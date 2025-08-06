import { v } from "convex/values"
import { query, mutation } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get all items for a menu
export const getMenuItems = query({
  args: { 
    menuId: v.id("menus"),
    categoryId: v.optional(v.id("menuCategories")),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    let query = ctx.db
      .query("menuItems")
      .withIndex("by_menu_order", (q) => q.eq("menuId", args.menuId))

    if (args.categoryId !== undefined) {
      query = query.filter((q) => q.eq(q.field("categoryId"), args.categoryId))
    }

    if (args.activeOnly) {
      query = query.filter((q) => q.eq(q.field("isActive"), true))
    }

    const items = await query.collect()
    return items
  },
})

// Get a specific item
export const getItem = query({
  args: { itemId: v.id("menuItems") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const item = await ctx.db.get(args.itemId)
    if (!item) {
      throw new Error("Item not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || item.userId !== user._id) {
      throw new Error("Access denied")
    }

    return item
  },
})

// Create a new menu item
export const createItem = mutation({
  args: {
    menuId: v.id("menus"),
    categoryId: v.optional(v.id("menuCategories")),
    name: v.string(),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    originalPrice: v.optional(v.string()),
    currency: v.string(),
    displayOrder: v.optional(v.number()),
    isSpecial: v.optional(v.boolean()),
    allergens: v.optional(v.array(v.string())),
    dietaryInfo: v.optional(v.array(v.union(
      v.literal("vegetarian"),
      v.literal("vegan"),
      v.literal("gluten-free"),
      v.literal("dairy-free"),
      v.literal("nut-free"),
      v.literal("halal"),
      v.literal("kosher")
    ))),
    imageUrl: v.optional(v.string()),
    nutritionalInfo: v.optional(v.object({
      calories: v.optional(v.number()),
      protein: v.optional(v.number()),
      carbs: v.optional(v.number()),
      fat: v.optional(v.number()),
      fiber: v.optional(v.number()),
      sodium: v.optional(v.number()),
    })),
    variations: v.optional(v.array(v.object({
      name: v.string(),
      priceModifier: v.number(),
      description: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Verify category ownership if provided
    if (args.categoryId) {
      const category = await ctx.db.get(args.categoryId)
      if (!category || category.menuId !== args.menuId) {
        throw new Error("Invalid category")
      }
    }

    // Get user profile
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    // Determine display order if not provided
    let displayOrder = args.displayOrder
    if (displayOrder === undefined) {
      const existingItems = await ctx.db
        .query("menuItems")
        .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
        .filter((q) => 
          args.categoryId 
            ? q.eq(q.field("categoryId"), args.categoryId)
            : q.eq(q.field("categoryId"), undefined)
        )
        .collect()
      displayOrder = existingItems.length
    }

    const now = Date.now()
    const itemId = await ctx.db.insert("menuItems", {
      menuId: args.menuId,
      categoryId: args.categoryId,
      userId: user._id,
      name: args.name,
      description: args.description,
      price: args.price,
      originalPrice: args.originalPrice,
      currency: args.currency,
      displayOrder,
      isActive: true,
      isSpecial: args.isSpecial ?? false,
      allergens: args.allergens ?? [],
      dietaryInfo: args.dietaryInfo ?? [],
      imageUrl: args.imageUrl,
      availability: {
        isAvailable: true,
        availableDays: undefined,
        availableHours: undefined,
      },
      nutritionalInfo: args.nutritionalInfo,
      variations: args.variations ?? [],
      metadata: {
        confidence: undefined,
        originalText: undefined,
        manuallyEdited: false,
        timesOrdered: undefined,
      },
      createdAt: now,
      updatedAt: now,
    })

    // Update category metadata if item belongs to a category
    if (args.categoryId) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId: args.categoryId,
      })
    }

    // Update menu metadata
    const totalItems = await ctx.db
      .query("menuItems")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()

    await ctx.runMutation(api.menus.updateMenuMetadata, {
      menuId: args.menuId,
      metadata: {
        totalItems: totalItems.length,
      },
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "item_created",
      resourceType: "menu",
      resourceId: args.menuId,
      details: {
        description: `Created item: ${args.name}`,
        metadata: { itemName: args.name, itemId, price: args.price },
        success: true,
      },
    })

    return itemId
  },
})

// Update menu item
export const updateItem = mutation({
  args: {
    itemId: v.id("menuItems"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    originalPrice: v.optional(v.string()),
    displayOrder: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
    isSpecial: v.optional(v.boolean()),
    allergens: v.optional(v.array(v.string())),
    dietaryInfo: v.optional(v.array(v.union(
      v.literal("vegetarian"),
      v.literal("vegan"),
      v.literal("gluten-free"),
      v.literal("dairy-free"),
      v.literal("nut-free"),
      v.literal("halal"),
      v.literal("kosher")
    ))),
    imageUrl: v.optional(v.string()),
    availability: v.optional(v.object({
      isAvailable: v.optional(v.boolean()),
      availableDays: v.optional(v.array(v.union(
        v.literal("monday"),
        v.literal("tuesday"),
        v.literal("wednesday"),
        v.literal("thursday"),
        v.literal("friday"),
        v.literal("saturday"),
        v.literal("sunday")
      ))),
      availableHours: v.optional(v.object({
        start: v.string(),
        end: v.string(),
      })),
    })),
    nutritionalInfo: v.optional(v.object({
      calories: v.optional(v.number()),
      protein: v.optional(v.number()),
      carbs: v.optional(v.number()),
      fat: v.optional(v.number()),
      fiber: v.optional(v.number()),
      sodium: v.optional(v.number()),
    })),
    variations: v.optional(v.array(v.object({
      name: v.string(),
      priceModifier: v.number(),
      description: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const item = await ctx.db.get(args.itemId)
    if (!item) {
      throw new Error("Item not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || item.userId !== user._id) {
      throw new Error("Access denied")
    }

    const updateData: any = {
      updatedAt: Date.now(),
    }

    // Update fields if provided
    if (args.name !== undefined) updateData.name = args.name
    if (args.description !== undefined) updateData.description = args.description
    if (args.price !== undefined) updateData.price = args.price
    if (args.originalPrice !== undefined) updateData.originalPrice = args.originalPrice
    if (args.displayOrder !== undefined) updateData.displayOrder = args.displayOrder
    if (args.isActive !== undefined) updateData.isActive = args.isActive
    if (args.isSpecial !== undefined) updateData.isSpecial = args.isSpecial
    if (args.allergens !== undefined) updateData.allergens = args.allergens
    if (args.dietaryInfo !== undefined) updateData.dietaryInfo = args.dietaryInfo
    if (args.imageUrl !== undefined) updateData.imageUrl = args.imageUrl
    if (args.nutritionalInfo !== undefined) updateData.nutritionalInfo = args.nutritionalInfo
    if (args.variations !== undefined) updateData.variations = args.variations

    if (args.availability !== undefined) {
      updateData.availability = {
        ...item.availability,
        ...args.availability,
      }
    }

    // Mark as manually edited
    updateData.metadata = {
      ...item.metadata,
      manuallyEdited: true,
    }

    await ctx.db.patch(args.itemId, updateData)

    // Update category metadata if item belongs to a category
    if (item.categoryId) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId: item.categoryId,
      })
    }

    return args.itemId
  },
})

// Move item to different category
export const moveItemToCategory = mutation({
  args: {
    itemId: v.id("menuItems"),
    newCategoryId: v.optional(v.id("menuCategories")), // undefined for uncategorized
    newDisplayOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const item = await ctx.db.get(args.itemId)
    if (!item) {
      throw new Error("Item not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || item.userId !== user._id) {
      throw new Error("Access denied")
    }

    // Verify new category if provided
    if (args.newCategoryId) {
      const newCategory = await ctx.db.get(args.newCategoryId)
      if (!newCategory || newCategory.menuId !== item.menuId) {
        throw new Error("Invalid category")
      }
    }

    const oldCategoryId = item.categoryId

    // Determine new display order
    let newDisplayOrder = args.newDisplayOrder
    if (newDisplayOrder === undefined) {
      const existingItems = await ctx.db
        .query("menuItems")
        .withIndex("by_menu", (q) => q.eq("menuId", item.menuId))
        .filter((q) => 
          args.newCategoryId 
            ? q.eq(q.field("categoryId"), args.newCategoryId)
            : q.eq(q.field("categoryId"), undefined)
        )
        .collect()
      newDisplayOrder = existingItems.length
    }

    await ctx.db.patch(args.itemId, {
      categoryId: args.newCategoryId,
      displayOrder: newDisplayOrder,
      updatedAt: Date.now(),
    })

    // Update both old and new category metadata
    if (oldCategoryId) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId: oldCategoryId,
      })
    }
    if (args.newCategoryId) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId: args.newCategoryId,
      })
    }

    return args.itemId
  },
})

// Delete menu item
export const deleteItem = mutation({
  args: { itemId: v.id("menuItems") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const item = await ctx.db.get(args.itemId)
    if (!item) {
      throw new Error("Item not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || item.userId !== user._id) {
      throw new Error("Access denied")
    }

    const categoryId = item.categoryId
    const menuId = item.menuId

    // Delete the item
    await ctx.db.delete(args.itemId)

    // Update category metadata if item belonged to a category
    if (categoryId) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId,
      })
    }

    // Update menu metadata
    const remainingItems = await ctx.db
      .query("menuItems")
      .withIndex("by_menu", (q) => q.eq("menuId", menuId))
      .collect()

    await ctx.runMutation(api.menus.updateMenuMetadata, {
      menuId,
      metadata: {
        totalItems: remainingItems.length,
      },
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "item_deleted",
      resourceType: "menu",
      resourceId: menuId,
      details: {
        description: `Deleted item: ${item.name}`,
        metadata: { itemName: item.name, price: item.price },
        success: true,
      },
    })

    return args.itemId
  },
})

// Reorder items within a category
export const reorderItems = mutation({
  args: {
    menuId: v.id("menus"),
    categoryId: v.optional(v.id("menuCategories")),
    itemIds: v.array(v.id("menuItems")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Update display order for each item
    for (let i = 0; i < args.itemIds.length; i++) {
      const itemId = args.itemIds[i]
      const item = await ctx.db.get(itemId)
      
      if (item && 
          item.menuId === args.menuId && 
          item.categoryId === args.categoryId) {
        await ctx.db.patch(itemId, {
          displayOrder: i,
          updatedAt: Date.now(),
        })
      }
    }

    return args.menuId
  },
})

// Search items within a menu
export const searchMenuItems = query({
  args: {
    menuId: v.id("menus"),
    query: v.string(),
    filters: v.optional(v.object({
      categoryId: v.optional(v.id("menuCategories")),
      priceRange: v.optional(v.object({
        min: v.number(),
        max: v.number(),
      })),
      dietaryInfo: v.optional(v.array(v.string())),
      isSpecial: v.optional(v.boolean()),
      isAvailable: v.optional(v.boolean()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Get all items and filter in memory (simple implementation)
    let items = await ctx.db
      .query("menuItems")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect()

    // Apply filters
    if (args.filters) {
      if (args.filters.categoryId) {
        items = items.filter(item => item.categoryId === args.filters!.categoryId)
      }
      if (args.filters.priceRange && args.filters.priceRange.min !== undefined && args.filters.priceRange.max !== undefined) {
        items = items.filter(item => 
          item.price !== undefined &&
          item.price >= args.filters!.priceRange!.min &&
          item.price <= args.filters!.priceRange!.max
        )
      }
      if (args.filters.dietaryInfo && args.filters.dietaryInfo.length > 0) {
        items = items.filter(item => 
          args.filters!.dietaryInfo!.some(diet => item.dietaryInfo.includes(diet as any))
        )
      }
      if (args.filters.isSpecial !== undefined) {
        items = items.filter(item => item.isSpecial === args.filters!.isSpecial)
      }
      if (args.filters.isAvailable !== undefined) {
        items = items.filter(item => item.availability.isAvailable === args.filters!.isAvailable)
      }
    }

    // Apply text search
    const queryLower = args.query.toLowerCase()
    items = items.filter(item => 
      item.name.toLowerCase().includes(queryLower) ||
      (item.description && item.description.toLowerCase().includes(queryLower)) ||
      item.allergens.some(allergen => allergen.toLowerCase().includes(queryLower))
    )

    return items
  },
})

// Get item statistics for a menu
export const getItemStats = query({
  args: { menuId: v.id("menus") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu) {
      throw new Error("Menu not found")
    }
    if (menu.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    const items = await ctx.db
      .query("menuItems")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()

    const stats = {
      totalItems: items.length,
      activeItems: items.filter(item => item.isActive).length,
      specialItems: items.filter(item => item.isSpecial).length,
      itemsWithPrices: items.filter(item => item.price !== undefined).length,
      itemsWithImages: items.filter(item => item.imageUrl).length,
      itemsWithNutrition: items.filter(item => item.nutritionalInfo).length,
      averagePrice: 0,
      priceRange: { min: 0, max: 0 },
      dietaryBreakdown: {} as Record<string, number>,
      allergenBreakdown: {} as Record<string, number>,
    }

    // Calculate price statistics
    const prices = items.filter(item => item.price !== undefined).map(item => item.price!)
    if (prices.length > 0) {
      stats.averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length
      stats.priceRange.min = Math.min(...prices)
      stats.priceRange.max = Math.max(...prices)
    }

    // Calculate dietary info breakdown
    items.forEach(item => {
      item.dietaryInfo.forEach(diet => {
        stats.dietaryBreakdown[diet] = (stats.dietaryBreakdown[diet] || 0) + 1
      })
      item.allergens.forEach(allergen => {
        stats.allergenBreakdown[allergen] = (stats.allergenBreakdown[allergen] || 0) + 1
      })
    })

    return stats
  },
})

// Bulk update items (useful for category changes, price updates, etc.)
export const bulkUpdateItems = mutation({
  args: {
    itemIds: v.array(v.id("menuItems")),
    updates: v.object({
      isActive: v.optional(v.boolean()),
      categoryId: v.optional(v.id("menuCategories")),
      priceMultiplier: v.optional(v.number()), // Multiply all prices by this factor
      addDietaryInfo: v.optional(v.array(v.string())),
      removeDietaryInfo: v.optional(v.array(v.string())),
      addAllergens: v.optional(v.array(v.string())),
      removeAllergens: v.optional(v.array(v.string())),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user for ownership verification
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    const updatedItems: string[] = []
    const affectedCategories = new Set<Id<"menuCategories">>()

    for (const itemId of args.itemIds) {
      const item = await ctx.db.get(itemId)
      if (!item || item.userId !== user._id) {
        continue // Skip items that don't exist or aren't owned by the user
      }

      const updateData: any = {
        updatedAt: Date.now(),
      }

      if (args.updates.isActive !== undefined) {
        updateData.isActive = args.updates.isActive
      }

      if (args.updates.categoryId !== undefined) {
        const oldCategoryId = item.categoryId
        updateData.categoryId = args.updates.categoryId
        if (oldCategoryId) affectedCategories.add(oldCategoryId)
        if (args.updates.categoryId) affectedCategories.add(args.updates.categoryId)
      }

      if (args.updates.priceMultiplier && item.price) {
        updateData.price = Math.round(item.price * args.updates.priceMultiplier * 100) / 100
      }

      // Handle dietary info updates
      let dietaryInfo = [...item.dietaryInfo]
      if (args.updates.addDietaryInfo) {
        args.updates.addDietaryInfo.forEach(diet => {
          if (!dietaryInfo.includes(diet as any)) {
            dietaryInfo.push(diet as any)
          }
        })
      }
      if (args.updates.removeDietaryInfo) {
        dietaryInfo = dietaryInfo.filter(diet => 
          !args.updates.removeDietaryInfo!.includes(diet)
        )
      }
      updateData.dietaryInfo = dietaryInfo

      // Handle allergen updates
      let allergens = [...item.allergens]
      if (args.updates.addAllergens) {
        args.updates.addAllergens.forEach(allergen => {
          if (!allergens.includes(allergen)) {
            allergens.push(allergen)
          }
        })
      }
      if (args.updates.removeAllergens) {
        allergens = allergens.filter(allergen => 
          !args.updates.removeAllergens!.includes(allergen)
        )
      }
      updateData.allergens = allergens

      await ctx.db.patch(itemId, updateData)
      updatedItems.push(itemId)
    }

    // Update affected category metadata
    for (const categoryId of affectedCategories) {
      await ctx.runMutation(api.menuCategories.updateCategoryMetadata, {
        categoryId,
      })
    }

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "items_bulk_updated",
      resourceType: "menu",
      details: {
        description: `Bulk updated ${updatedItems.length} items`,
        metadata: { 
          itemCount: updatedItems.length,
          updates: args.updates,
        },
        success: true,
      },
    })

    return { updatedCount: updatedItems.length, updatedItems }
  },
})