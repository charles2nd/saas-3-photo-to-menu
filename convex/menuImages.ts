import { v } from "convex/values"
import { query, mutation, action } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get all images for the current user
export const getUserImages = query({
  args: {
    status: v.optional(v.union(v.literal("uploaded"), v.literal("processing"), v.literal("completed"), v.literal("failed"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let query = ctx.db
      .query("menuImages")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))

    if (args.status) {
      query = ctx.db
        .query("menuImages")
        .withIndex("by_user_and_status", (q) => 
          q.eq("clerkId", identity.subject).eq("status", args.status)
        )
    }

    const images = await query.order("desc").take(args.limit ?? 50)
    return images
  },
})

// Get a specific image by ID
export const getImage = query({
  args: { imageId: v.id("menuImages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const image = await ctx.db.get(args.imageId)
    if (!image) {
      throw new Error("Image not found")
    }

    // Check ownership
    if (image.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    return image
  },
})

// Create a new image record after upload
export const createImageRecord = mutation({
  args: {
    originalFileName: v.string(),
    fileSize: v.number(),
    mimeType: v.string(),
    storageId: v.id("_storage"),
    metadata: v.optional(v.object({
      width: v.optional(v.number()),
      height: v.optional(v.number()),
      format: v.optional(v.string()),
      colorProfile: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user profile
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User profile not found")
    }

    const now = Date.now()
    const imageId = await ctx.db.insert("menuImages", {
      userId: user._id,
      clerkId: identity.subject,
      originalFileName: args.originalFileName,
      fileSize: args.fileSize,
      mimeType: args.mimeType,
      storageId: args.storageId,
      status: "uploaded",
      metadata: args.metadata ?? {
        width: undefined,
        height: undefined,
        format: undefined,
        colorProfile: undefined,
      },
      createdAt: now,
      updatedAt: now,
    })

    // Schedule OCR processing
    await ctx.scheduler.runAfter(0, api.menuImages.processImage, { imageId })

    return imageId
  },
})

// Update image processing status
export const updateImageStatus = mutation({
  args: {
    imageId: v.id("menuImages"),
    status: v.union(v.literal("processing"), v.literal("completed"), v.literal("failed")),
    extractedText: v.optional(v.string()),
    confidence: v.optional(v.number()),
    processingTimeMs: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    processingLog: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const image = await ctx.db.get(args.imageId)
    if (!image) {
      throw new Error("Image not found")
    }

    const updateData: any = {
      status: args.status,
      updatedAt: Date.now(),
    }

    if (args.extractedText !== undefined) {
      updateData.extractedText = args.extractedText
    }
    if (args.confidence !== undefined) {
      updateData.confidence = args.confidence
    }
    if (args.processingTimeMs !== undefined) {
      updateData.processingTimeMs = args.processingTimeMs
    }
    if (args.errorMessage !== undefined) {
      updateData.errorMessage = args.errorMessage
    }
    if (args.processingLog !== undefined) {
      updateData.processingLog = args.processingLog
    }

    await ctx.db.patch(args.imageId, updateData)

    // If processing completed successfully, increment usage
    if (args.status === "completed") {
      await ctx.runMutation(api.userProfiles.incrementUsage, { type: "image" })
    }

    return args.imageId
  },
})

// Process image using OCR (action for external API calls)
export const processImage = action({
  args: { 
    imageId: v.id("menuImages"),
    preferredProvider: v.optional(v.union(v.literal("openai"), v.literal("google-vision"))),
  },
  handler: async (ctx, args) => {
    const startTime = Date.now()
    
    try {
      // Update status to processing
      await ctx.runMutation(api.menuImages.updateImageStatus, {
        imageId: args.imageId,
        status: "processing",
        processingLog: "Starting OCR processing...",
      })

      // Get the image record
      const image = await ctx.runQuery(api.menuImages.getImage, { imageId: args.imageId })
      if (!image) {
        throw new Error("Image not found")
      }

      // Get the file URL from Convex storage
      const fileUrl = await ctx.storage.getUrl(image.storageId)
      if (!fileUrl) {
        throw new Error("File URL not available")
      }

      // Process image using the comprehensive OCR system
      const ocrResult = await ctx.runAction(api.ocrProcessor.processImageOCR, {
        imageUrl: fileUrl,
        mimeType: image.mimeType,
        preferredProvider: args.preferredProvider,
      })

      const processingTime = Date.now() - startTime

      // Update with results
      await ctx.runMutation(api.menuImages.updateImageStatus, {
        imageId: args.imageId,
        status: "completed",
        extractedText: ocrResult.extractedText,
        confidence: ocrResult.confidence,
        processingTimeMs: processingTime,
        processingLog: `OCR completed in ${processingTime}ms with confidence ${ocrResult.confidence} using ${ocrResult.provider}`,
      })

      // Log the activity
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "image_processed",
        resourceType: "image",
        resourceId: args.imageId,
        details: {
          description: `OCR processing completed for ${image.originalFileName}`,
          metadata: {
            confidence: ocrResult.confidence,
            processingTimeMs: processingTime,
            textLength: ocrResult.extractedText.length,
            provider: ocrResult.provider,
            categoriesFound: ocrResult.structuredData?.length || 0,
            errors: ocrResult.errors || [],
          },
          success: true,
          duration: processingTime,
        },
      })

      // If we have structured data, create menu records
      if (ocrResult.structuredData && ocrResult.structuredData.length > 0) {
        try {
          await ctx.runMutation(api.menuImages.createMenuFromOCR, {
            imageId: args.imageId,
            structuredData: ocrResult.structuredData,
            confidence: ocrResult.confidence,
          })
        } catch (menuCreationError) {
          console.warn("Failed to create menu from OCR data:", menuCreationError)
          // Don't fail the OCR process if menu creation fails
        }
      }

      return { 
        success: true, 
        text: ocrResult.extractedText, 
        confidence: ocrResult.confidence,
        provider: ocrResult.provider,
        structuredData: ocrResult.structuredData,
        errors: ocrResult.errors || []
      }

    } catch (error) {
      const processingTime = Date.now() - startTime
      const errorMessage = error instanceof Error ? error.message : "Unknown error"

      await ctx.runMutation(api.menuImages.updateImageStatus, {
        imageId: args.imageId,
        status: "failed",
        errorMessage,
        processingTimeMs: processingTime,
        processingLog: `OCR failed after ${processingTime}ms: ${errorMessage}`,
      })

      // Log the error
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "image_processing_failed",
        resourceType: "image",
        resourceId: args.imageId,
        details: {
          description: `OCR processing failed for ${image?.originalFileName || 'unknown file'}`,
          metadata: { error: errorMessage },
          success: false,
          errorMessage,
          duration: processingTime,
        },
      })

      throw error
    }
  },
})

// Delete an image and its associated data
export const deleteImage = mutation({
  args: { imageId: v.id("menuImages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const image = await ctx.db.get(args.imageId)
    if (!image) {
      throw new Error("Image not found")
    }

    // Check ownership
    if (image.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Delete the file from storage
    await ctx.storage.delete(image.storageId)

    // Delete the image record
    await ctx.db.delete(args.imageId)

    // Log the activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "image_deleted",
      resourceType: "image",
      resourceId: args.imageId,
      details: {
        description: `Deleted image ${image.originalFileName}`,
        metadata: { fileSize: image.fileSize },
        success: true,
      },
    })

    return args.imageId
  },
})

// Get image processing statistics
export const getProcessingStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const images = await ctx.db
      .query("menuImages")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .collect()

    const stats = {
      total: images.length,
      uploaded: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      averageProcessingTime: 0,
      averageConfidence: 0,
      totalFileSize: 0,
    }

    let totalProcessingTime = 0
    let totalConfidence = 0
    let completedCount = 0

    images.forEach(image => {
      stats[image.status]++
      stats.totalFileSize += image.fileSize

      if (image.processingTimeMs) {
        totalProcessingTime += image.processingTimeMs
      }

      if (image.confidence && image.status === "completed") {
        totalConfidence += image.confidence
        completedCount++
      }
    })

    if (images.length > 0) {
      stats.averageProcessingTime = totalProcessingTime / images.length
    }

    if (completedCount > 0) {
      stats.averageConfidence = totalConfidence / completedCount
    }

    return stats
  },
})

// Reprocess a failed image
export const reprocessImage = mutation({
  args: { imageId: v.id("menuImages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const image = await ctx.db.get(args.imageId)
    if (!image) {
      throw new Error("Image not found")
    }

    // Check ownership
    if (image.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Only allow reprocessing failed images
    if (image.status !== "failed") {
      throw new Error("Image is not in failed state")
    }

    // Reset status to uploaded and clear error data
    await ctx.db.patch(args.imageId, {
      status: "uploaded",
      errorMessage: undefined,
      processingLog: undefined,
      updatedAt: Date.now(),
    })

    // Schedule reprocessing
    await ctx.scheduler.runAfter(0, api.menuImages.processImage, { imageId: args.imageId })

    return args.imageId
  },
})

// Batch process multiple images with rate limiting
export const batchProcessImages = action({
  args: {
    imageIds: v.array(v.id("menuImages")),
    batchSize: v.optional(v.number()),
    delayMs: v.optional(v.number()),
    preferredProvider: v.optional(v.union(v.literal("openai"), v.literal("google-vision"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const batchSize = args.batchSize || 3
    const delayMs = args.delayMs || 2000
    const results: Array<{
      imageId: string
      success: boolean
      error?: string
      processingTimeMs?: number
    }> = []

    // Process images in batches
    for (let i = 0; i < args.imageIds.length; i += batchSize) {
      const batch = args.imageIds.slice(i, i + batchSize)
      
      const batchPromises = batch.map(async (imageId) => {
        const startTime = Date.now()
        try {
          await ctx.runAction(api.menuImages.processImage, { 
            imageId, 
            preferredProvider: args.preferredProvider 
          })
          return {
            imageId,
            success: true,
            processingTimeMs: Date.now() - startTime
          }
        } catch (error) {
          return {
            imageId,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
            processingTimeMs: Date.now() - startTime
          }
        }
      })

      const batchResults = await Promise.allSettled(batchPromises)
      
      for (const result of batchResults) {
        if (result.status === 'fulfilled') {
          results.push(result.value)
        } else {
          results.push({
            imageId: 'unknown',
            success: false,
            error: result.reason?.message || 'Batch processing failed'
          })
        }
      }

      // Delay between batches (except for the last batch)
      if (i + batchSize < args.imageIds.length) {
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
    }

    // Log batch processing activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "batch_images_processed",
      resourceType: "image",
      details: {
        description: `Batch processed ${args.imageIds.length} images`,
        metadata: {
          totalImages: args.imageIds.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          batchSize,
          delayMs,
          preferredProvider: args.preferredProvider || 'auto',
        },
        success: results.some(r => r.success),
      },
    })

    return {
      totalProcessed: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    }
  },
})

// Get OCR processing queue status
export const getProcessingQueue = query({
  args: {
    status: v.optional(v.union(v.literal("uploaded"), v.literal("processing"), v.literal("completed"), v.literal("failed"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let query = ctx.db
      .query("menuImages")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))

    if (args.status) {
      query = ctx.db
        .query("menuImages")
        .withIndex("by_user_and_status", (q) => 
          q.eq("clerkId", identity.subject).eq("status", args.status)
        )
    }

    const images = await query
      .order("desc")
      .take(args.limit || 20)

    const queueStats = {
      uploaded: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      averageProcessingTime: 0,
      averageConfidence: 0,
    }

    let totalProcessingTime = 0
    let totalConfidence = 0
    let completedCount = 0
    let processedCount = 0

    images.forEach(image => {
      queueStats[image.status]++

      if (image.processingTimeMs) {
        totalProcessingTime += image.processingTimeMs
        processedCount++
      }

      if (image.confidence && image.status === "completed") {
        totalConfidence += image.confidence
        completedCount++
      }
    })

    queueStats.averageProcessingTime = processedCount > 0 ? totalProcessingTime / processedCount : 0
    queueStats.averageConfidence = completedCount > 0 ? totalConfidence / completedCount : 0

    return {
      images: images.map(img => ({
        _id: img._id,
        originalFileName: img.originalFileName,
        status: img.status,
        confidence: img.confidence,
        processingTimeMs: img.processingTimeMs,
        errorMessage: img.errorMessage,
        createdAt: img.createdAt,
        updatedAt: img.updatedAt,
      })),
      stats: queueStats,
      totalInQueue: images.length
    }
  },
})

// Create menu records from OCR structured data
export const createMenuFromOCR = mutation({
  args: {
    imageId: v.id("menuImages"),
    structuredData: v.array(v.object({
      name: v.string(),
      description: v.optional(v.string()),
      items: v.array(v.object({
        name: v.string(),
        description: v.optional(v.string()),
        price: v.optional(v.number()),
        originalPrice: v.optional(v.string()),
        dietaryLabels: v.array(v.string()),
        allergens: v.optional(v.array(v.string())),
        isSpecial: v.optional(v.boolean()),
        variations: v.optional(v.array(v.object({
          name: v.string(),
          priceModifier: v.number(),
          description: v.optional(v.string()),
        }))),
      })),
    })),
    confidence: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user profile
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User profile not found")
    }

    // Get the image record
    const image = await ctx.db.get(args.imageId)
    if (!image || image.clerkId !== identity.subject) {
      throw new Error("Image not found or access denied")
    }

    const now = Date.now()

    // Create menu record
    const menuId = await ctx.db.insert("menus", {
      userId: user._id,
      clerkId: identity.subject,
      imageId: args.imageId,
      name: `Menu from ${image.originalFileName}`,
      description: `Automatically parsed menu with ${args.confidence.toFixed(2)} confidence`,
      language: "en",
      currency: "USD",
      status: "draft",
      tags: ["ocr-parsed", "auto-generated"],
      metadata: {
        totalItems: 0,
        totalCategories: args.structuredData.length,
        lastParsed: now,
        parsingMethod: "ocr",
        averagePrice: undefined,
      },
      settings: {
        showPrices: true,
        showDescriptions: true,
        showCategories: true,
        showImages: false,
        allowCustomizations: false,
      },
      createdAt: now,
      updatedAt: now,
    })

    let totalItems = 0
    let totalPrice = 0
    let itemsWithPrice = 0

    // Create categories and items
    for (let categoryIndex = 0; categoryIndex < args.structuredData.length; categoryIndex++) {
      const categoryData = args.structuredData[categoryIndex]
      
      const categoryId = await ctx.db.insert("menuCategories", {
        menuId,
        userId: user._id,
        name: categoryData.name,
        description: categoryData.description,
        displayOrder: categoryIndex,
        isActive: true,
        metadata: {
          itemCount: categoryData.items.length,
          averagePrice: undefined,
          priceRange: undefined,
        },
        createdAt: now,
        updatedAt: now,
      })

      let categoryTotal = 0
      let categoryItemsWithPrice = 0
      let categoryMinPrice: number | undefined
      let categoryMaxPrice: number | undefined

      // Create items
      for (let itemIndex = 0; itemIndex < categoryData.items.length; itemIndex++) {
        const itemData = categoryData.items[itemIndex]
        
        const itemId = await ctx.db.insert("menuItems", {
          menuId,
          categoryId,
          userId: user._id,
          name: itemData.name,
          description: itemData.description,
          price: itemData.price,
          originalPrice: itemData.originalPrice,
          currency: "USD",
          displayOrder: itemIndex,
          isActive: true,
          isSpecial: itemData.isSpecial || false,
          allergens: itemData.allergens || [],
          dietaryInfo: itemData.dietaryLabels.filter((label): label is 
            "vegetarian" | "vegan" | "gluten-free" | "dairy-free" | "nut-free" | "halal" | "kosher" => 
            ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free", "halal", "kosher"].includes(label)
          ),
          availability: {
            isAvailable: true,
          },
          variations: itemData.variations?.map(v => ({
            name: v.name,
            priceModifier: v.priceModifier,
            description: v.description,
          })) || [],
          metadata: {
            confidence: args.confidence,
            originalText: `${itemData.name} ${itemData.description || ''} ${itemData.originalPrice || ''}`.trim(),
            manuallyEdited: false,
          },
          createdAt: now,
          updatedAt: now,
        })

        totalItems++

        if (itemData.price && itemData.price > 0) {
          totalPrice += itemData.price
          itemsWithPrice++
          categoryTotal += itemData.price
          categoryItemsWithPrice++

          if (!categoryMinPrice || itemData.price < categoryMinPrice) {
            categoryMinPrice = itemData.price
          }
          if (!categoryMaxPrice || itemData.price > categoryMaxPrice) {
            categoryMaxPrice = itemData.price
          }
        }
      }

      // Update category metadata with price information
      const categoryMetadata: any = {
        itemCount: categoryData.items.length,
        averagePrice: categoryItemsWithPrice > 0 ? categoryTotal / categoryItemsWithPrice : undefined,
      }

      if (categoryMinPrice !== undefined && categoryMaxPrice !== undefined) {
        categoryMetadata.priceRange = {
          min: categoryMinPrice,
          max: categoryMaxPrice,
        }
      }

      await ctx.db.patch(categoryId, {
        metadata: categoryMetadata,
        updatedAt: now,
      })
    }

    // Update menu metadata
    await ctx.db.patch(menuId, {
      metadata: {
        totalItems,
        totalCategories: args.structuredData.length,
        lastParsed: now,
        parsingMethod: "ocr",
        averagePrice: itemsWithPrice > 0 ? totalPrice / itemsWithPrice : undefined,
      },
      updatedAt: now,
    })

    // Log the menu creation
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "menu_created",
      resourceType: "menu",
      resourceId: menuId,
      details: {
        description: `Menu created from OCR processing of ${image.originalFileName}`,
        metadata: {
          imageId: args.imageId,
          confidence: args.confidence,
          totalCategories: args.structuredData.length,
          totalItems,
          ocrProvider: "auto-detected",
        },
        success: true,
      },
    })

    return {
      menuId,
      totalCategories: args.structuredData.length,
      totalItems,
      averagePrice: itemsWithPrice > 0 ? totalPrice / itemsWithPrice : undefined,
    }
  },
})