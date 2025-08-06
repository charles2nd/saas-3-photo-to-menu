import { v } from "convex/values"
import { query, mutation, action } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get all menus for the current user
export const getUserMenus = query({
  args: {
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let query = ctx.db
      .query("menus")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))

    if (args.status) {
      query = ctx.db
        .query("menus")
        .withIndex("by_user_and_status", (q) => 
          q.eq("clerkId", identity.subject).eq("status", args.status)
        )
    }

    const menus = await query.order("desc").take(args.limit ?? 50)
    return menus
  },
})

// Get a specific menu with categories and items
export const getMenuWithDetails = query({
  args: { menuId: v.id("menus") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }

    // Check ownership
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Get categories
    const categories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu_order", (q) => q.eq("menuId", args.menuId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect()

    // Get items for each category
    const categoriesWithItems = await Promise.all(
      categories.map(async (category) => {
        const items = await ctx.db
          .query("menuItems")
          .withIndex("by_menu_order", (q) => q.eq("menuId", args.menuId))
          .filter((q) => 
            q.and(
              q.eq(q.field("categoryId"), category._id),
              q.eq(q.field("isActive"), true)
            )
          )
          .collect()

        return {
          ...category,
          items,
        }
      })
    )

    // Get uncategorized items
    const uncategorizedItems = await ctx.db
      .query("menuItems")
      .withIndex("by_menu_order", (q) => q.eq("menuId", args.menuId))
      .filter((q) => 
        q.and(
          q.eq(q.field("categoryId"), undefined),
          q.eq(q.field("isActive"), true)
        )
      )
      .collect()

    return {
      ...menu,
      categories: categoriesWithItems,
      uncategorizedItems,
    }
  },
})

// Create a new menu
export const createMenu = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    restaurantName: v.optional(v.string()),
    cuisine: v.optional(v.string()),
    priceRange: v.optional(v.union(v.literal("$"), v.literal("$$"), v.literal("$$$"), v.literal("$$$$"))),
    language: v.optional(v.string()),
    currency: v.optional(v.string()),
    imageId: v.optional(v.id("menuImages")),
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

    // Check usage limits
    const usageCheck = await ctx.runQuery(api.userProfiles.checkUsageLimit, { type: "menu" })
    if (!usageCheck.canPerform) {
      throw new Error(`Menu limit reached. Current: ${usageCheck.currentUsage}, Limit: ${usageCheck.limit}`)
    }

    const now = Date.now()
    const menuId = await ctx.db.insert("menus", {
      userId: user._id,
      clerkId: identity.subject,
      imageId: args.imageId,
      name: args.name,
      description: args.description,
      restaurantName: args.restaurantName,
      cuisine: args.cuisine,
      priceRange: args.priceRange,
      language: args.language ?? "en",
      currency: args.currency ?? "USD",
      status: "draft",
      tags: [],
      metadata: {
        totalItems: 0,
        totalCategories: 0,
        parsingMethod: args.imageId ? "ocr" : "manual",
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

    // Increment usage
    await ctx.runMutation(api.userProfiles.incrementUsage, { type: "menu" })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "menu_created",
      resourceType: "menu",
      resourceId: menuId,
      details: {
        description: `Created menu: ${args.name}`,
        metadata: { restaurantName: args.restaurantName, cuisine: args.cuisine },
        success: true,
      },
    })

    return menuId
  },
})

// Update menu information
export const updateMenu = mutation({
  args: {
    menuId: v.id("menus"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    restaurantName: v.optional(v.string()),
    cuisine: v.optional(v.string()),
    priceRange: v.optional(v.union(v.literal("$"), v.literal("$$"), v.literal("$$$"), v.literal("$$$$"))),
    language: v.optional(v.string()),
    currency: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    settings: v.optional(v.object({
      showPrices: v.optional(v.boolean()),
      showDescriptions: v.optional(v.boolean()),
      showCategories: v.optional(v.boolean()),
      showImages: v.optional(v.boolean()),
      allowCustomizations: v.optional(v.boolean()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }

    // Check ownership
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    const updateData: any = {
      updatedAt: Date.now(),
    }

    // Update fields if provided
    if (args.name !== undefined) updateData.name = args.name
    if (args.description !== undefined) updateData.description = args.description
    if (args.restaurantName !== undefined) updateData.restaurantName = args.restaurantName
    if (args.cuisine !== undefined) updateData.cuisine = args.cuisine
    if (args.priceRange !== undefined) updateData.priceRange = args.priceRange
    if (args.language !== undefined) updateData.language = args.language
    if (args.currency !== undefined) updateData.currency = args.currency
    if (args.tags !== undefined) updateData.tags = args.tags

    if (args.settings !== undefined) {
      updateData.settings = {
        ...menu.settings,
        ...args.settings,
      }
    }

    await ctx.db.patch(args.menuId, updateData)

    return args.menuId
  },
})

// Update menu status
export const updateMenuStatus = mutation({
  args: {
    menuId: v.id("menus"),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }

    // Check ownership
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    await ctx.db.patch(args.menuId, {
      status: args.status,
      updatedAt: Date.now(),
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "menu_status_updated",
      resourceType: "menu",
      resourceId: args.menuId,
      details: {
        description: `Menu status changed to ${args.status}`,
        metadata: { previousStatus: menu.status, newStatus: args.status },
        success: true,
      },
    })

    return args.menuId
  },
})

// Delete a menu and all associated data
export const deleteMenu = mutation({
  args: { menuId: v.id("menus") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }

    // Check ownership
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Delete all menu items
    const items = await ctx.db
      .query("menuItems")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()
    
    for (const item of items) {
      await ctx.db.delete(item._id)
    }

    // Delete all categories
    const categories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()
    
    for (const category of categories) {
      await ctx.db.delete(category._id)
    }

    // Delete associated websites
    const websites = await ctx.db
      .query("websites")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()
    
    for (const website of websites) {
      await ctx.db.delete(website._id)
    }

    // Delete the menu
    await ctx.db.delete(args.menuId)

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "menu_deleted",
      resourceType: "menu",
      resourceId: args.menuId,
      details: {
        description: `Deleted menu: ${menu.name}`,
        metadata: { 
          itemCount: items.length, 
          categoryCount: categories.length,
          websiteCount: websites.length,
        },
        success: true,
      },
    })

    return args.menuId
  },
})

// Parse menu from extracted text
export const parseMenuFromText = action({
  args: {
    menuId: v.id("menus"),
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const menu = await ctx.runQuery(api.menus.getMenuWithDetails, { menuId: args.menuId })
      if (!menu) {
        throw new Error("Menu not found")
      }

      // Parse the text into structured data
      const parsedData = await parseMenuText(args.extractedText)

      // Create categories and items
      for (const categoryData of parsedData.categories) {
        const categoryId = await ctx.runMutation(api.menuCategories.createCategory, {
          menuId: args.menuId,
          name: categoryData.name,
          description: categoryData.description,
          displayOrder: categoryData.order,
        })

        // Create items for this category
        for (const itemData of categoryData.items) {
          await ctx.runMutation(api.menuItems.createItem, {
            menuId: args.menuId,
            categoryId,
            name: itemData.name,
            description: itemData.description,
            price: itemData.price,
            originalPrice: itemData.originalPrice,
            currency: menu.currency,
            displayOrder: itemData.order,
            allergens: itemData.allergens || [],
            dietaryInfo: itemData.dietaryInfo || [],
          })
        }
      }

      // Create uncategorized items
      for (const itemData of parsedData.uncategorizedItems) {
        await ctx.runMutation(api.menuItems.createItem, {
          menuId: args.menuId,
          name: itemData.name,
          description: itemData.description,
          price: itemData.price,
          originalPrice: itemData.originalPrice,
          currency: menu.currency,
          displayOrder: itemData.order,
          allergens: itemData.allergens || [],
          dietaryInfo: itemData.dietaryInfo || [],
        })
      }

      // Update menu metadata
      await ctx.runMutation(api.menus.updateMenuMetadata, {
        menuId: args.menuId,
        metadata: {
          totalCategories: parsedData.categories.length,
          totalItems: parsedData.categories.reduce((sum, cat) => sum + cat.items.length, 0) + parsedData.uncategorizedItems.length,
          lastParsed: Date.now(),
          parsingMethod: "ocr",
        },
      })

      return { success: true, categoriesCreated: parsedData.categories.length }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error"
      
      // Log the error
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "menu_parsing_failed",
        resourceType: "menu",
        resourceId: args.menuId,
        details: {
          description: "Failed to parse menu from text",
          metadata: { error: errorMessage },
          success: false,
          errorMessage,
        },
      })

      throw error
    }
  },
})

// Update menu metadata (internal helper)
export const updateMenuMetadata = mutation({
  args: {
    menuId: v.id("menus"),
    metadata: v.object({
      averagePrice: v.optional(v.number()),
      totalItems: v.optional(v.number()),
      totalCategories: v.optional(v.number()),
      lastParsed: v.optional(v.number()),
      parsingMethod: v.optional(v.union(v.literal("ocr"), v.literal("manual"), v.literal("import"))),
    }),
  },
  handler: async (ctx, args) => {
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }

    await ctx.db.patch(args.menuId, {
      metadata: {
        ...menu.metadata,
        ...args.metadata,
      },
      updatedAt: Date.now(),
    })

    return args.menuId
  },
})

// Search menus
export const searchMenus = query({
  args: {
    query: v.string(),
    filters: v.optional(v.object({
      cuisine: v.optional(v.string()),
      priceRange: v.optional(v.union(v.literal("$"), v.literal("$$"), v.literal("$$$"), v.literal("$$$$"))),
      status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get all user menus and filter in memory (for simple implementation)
    // In production, you might want to use a search service like Algolia
    let menus = await ctx.db
      .query("menus")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .collect()

    // Apply filters
    if (args.filters) {
      if (args.filters.cuisine) {
        menus = menus.filter(menu => menu.cuisine === args.filters!.cuisine)
      }
      if (args.filters.priceRange) {
        menus = menus.filter(menu => menu.priceRange === args.filters!.priceRange)
      }
      if (args.filters.status) {
        menus = menus.filter(menu => menu.status === args.filters!.status)
      }
    }

    // Apply text search
    const queryLower = args.query.toLowerCase()
    menus = menus.filter(menu => 
      menu.name.toLowerCase().includes(queryLower) ||
      (menu.description && menu.description.toLowerCase().includes(queryLower)) ||
      (menu.restaurantName && menu.restaurantName.toLowerCase().includes(queryLower)) ||
      menu.tags.some(tag => tag.toLowerCase().includes(queryLower))
    )

    return menus
  },
})

// Helper function to parse menu text (simplified implementation)
async function parseMenuText(text: string) {
  const lines = text.split('\n').filter(line => line.trim().length > 0)
  const categories: any[] = []
  const uncategorizedItems: any[] = []
  
  let currentCategory: any = null
  let itemOrder = 0
  let categoryOrder = 0

  for (const line of lines) {
    const trimmedLine = line.trim()
    
    // Check if this looks like a category header (all caps, no price)
    if (isCategoryHeader(trimmedLine)) {
      if (currentCategory) {
        categories.push(currentCategory)
        categoryOrder++
      }
      
      currentCategory = {
        name: trimmedLine.toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
        description: undefined,
        order: categoryOrder,
        items: [],
      }
      continue
    }

    // Parse as menu item
    const item = parseMenuItem(trimmedLine, itemOrder++)
    if (item) {
      if (currentCategory) {
        currentCategory.items.push(item)
      } else {
        uncategorizedItems.push(item)
      }
    }
  }

  // Add the last category
  if (currentCategory) {
    categories.push(currentCategory)
  }

  return { categories, uncategorizedItems }
}

function isCategoryHeader(line: string): boolean {
  // Simple heuristic: all caps, no numbers, no dollar signs
  return line === line.toUpperCase() && 
         !/\d/.test(line) && 
         !line.includes('$') && 
         line.length > 2
}

function parseMenuItem(line: string, order: number) {
  const priceMatch = line.match(/\$(\d+\.?\d*)/)
  const price = priceMatch ? parseFloat(priceMatch[1]) : undefined
  
  let name = line
  let description = undefined

  // Split name and description if there's a dash
  const dashIndex = line.indexOf(' - ')
  if (dashIndex > 0 && priceMatch) {
    name = line.substring(0, dashIndex).trim()
    const afterDash = line.substring(dashIndex + 3)
    description = afterDash.replace(/\$\d+\.?\d*/, '').trim()
  } else if (priceMatch) {
    name = line.replace(/\$\d+\.?\d*/, '').trim()
  }

  // Clean up name
  name = name.replace(/ - $/, '').trim()

  if (!name) return null

  return {
    name,
    description: description || undefined,
    price,
    originalPrice: priceMatch ? priceMatch[0] : undefined,
    order,
    allergens: [],
    dietaryInfo: [],
  }
}