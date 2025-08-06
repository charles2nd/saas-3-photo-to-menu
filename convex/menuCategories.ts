import { v } from "convex/values"
import { query, mutation } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get categories for a specific menu
export const getMenuCategories = query({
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

    const categories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu_order", (q) => q.eq("menuId", args.menuId))
      .collect()

    return categories
  },
})

// Get a specific category with its items
export const getCategoryWithItems = query({
  args: { categoryId: v.id("menuCategories") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const category = await ctx.db.get(args.categoryId)
    if (!category) {
      throw new Error("Category not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || category.userId !== user._id) {
      throw new Error("Access denied")
    }

    // Get items for this category
    const items = await ctx.db
      .query("menuItems")
      .withIndex("by_menu_order", (q) => q.eq("menuId", category.menuId))
      .filter((q) => q.eq(q.field("categoryId"), category._id))
      .collect()

    return {
      ...category,
      items,
    }
  },
})

// Create a new category
export const createCategory = mutation({
  args: {
    menuId: v.id("menus"),
    name: v.string(),
    description: v.optional(v.string()),
    displayOrder: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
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
      const existingCategories = await ctx.db
        .query("menuCategories")
        .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
        .collect()
      displayOrder = existingCategories.length
    }

    const now = Date.now()
    const categoryId = await ctx.db.insert("menuCategories", {
      menuId: args.menuId,
      userId: user._id,
      name: args.name,
      description: args.description,
      displayOrder,
      isActive: true,
      imageUrl: args.imageUrl,
      metadata: {
        itemCount: 0,
        averagePrice: undefined,
        priceRange: undefined,
      },
      createdAt: now,
      updatedAt: now,
    })

    // Update menu metadata
    const categories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()

    await ctx.runMutation(api.menus.updateMenuMetadata, {
      menuId: args.menuId,
      metadata: {
        totalCategories: categories.length,
      },
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "category_created",
      resourceType: "menu",
      resourceId: args.menuId,
      details: {
        description: `Created category: ${args.name}`,
        metadata: { categoryName: args.name, categoryId },
        success: true,
      },
    })

    return categoryId
  },
})

// Update category
export const updateCategory = mutation({
  args: {
    categoryId: v.id("menuCategories"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    displayOrder: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const category = await ctx.db.get(args.categoryId)
    if (!category) {
      throw new Error("Category not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || category.userId !== user._id) {
      throw new Error("Access denied")
    }

    const updateData: any = {
      updatedAt: Date.now(),
    }

    if (args.name !== undefined) updateData.name = args.name
    if (args.description !== undefined) updateData.description = args.description
    if (args.displayOrder !== undefined) updateData.displayOrder = args.displayOrder
    if (args.imageUrl !== undefined) updateData.imageUrl = args.imageUrl
    if (args.isActive !== undefined) updateData.isActive = args.isActive

    await ctx.db.patch(args.categoryId, updateData)

    return args.categoryId
  },
})

// Delete category and optionally move items to another category
export const deleteCategory = mutation({
  args: {
    categoryId: v.id("menuCategories"),
    moveItemsToCategory: v.optional(v.id("menuCategories")), // If provided, move items here
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const category = await ctx.db.get(args.categoryId)
    if (!category) {
      throw new Error("Category not found")
    }

    // Verify ownership
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user || category.userId !== user._id) {
      throw new Error("Access denied")
    }

    // Get all items in this category
    const items = await ctx.db
      .query("menuItems")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .collect()

    // Move or delete items
    if (args.moveItemsToCategory) {
      // Verify the target category exists and is owned by the user
      const targetCategory = await ctx.db.get(args.moveItemsToCategory)
      if (!targetCategory || targetCategory.userId !== user._id) {
        throw new Error("Invalid target category")
      }

      // Move all items to the target category
      for (const item of items) {
        await ctx.db.patch(item._id, {
          categoryId: args.moveItemsToCategory,
          updatedAt: Date.now(),
        })
      }
    } else {
      // Delete all items in the category
      for (const item of items) {
        await ctx.db.delete(item._id)
      }
    }

    // Delete the category
    await ctx.db.delete(args.categoryId)

    // Update menu metadata
    const remainingCategories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu", (q) => q.eq("menuId", category.menuId))
      .collect()

    await ctx.runMutation(api.menus.updateMenuMetadata, {
      menuId: category.menuId,
      metadata: {
        totalCategories: remainingCategories.length,
      },
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "category_deleted",
      resourceType: "menu",
      resourceId: category.menuId,
      details: {
        description: `Deleted category: ${category.name}`,
        metadata: { 
          categoryName: category.name,
          itemCount: items.length,
          itemsMoved: !!args.moveItemsToCategory,
        },
        success: true,
      },
    })

    return args.categoryId
  },
})

// Reorder categories
export const reorderCategories = mutation({
  args: {
    menuId: v.id("menus"),
    categoryIds: v.array(v.id("menuCategories")),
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

    // Update display order for each category
    for (let i = 0; i < args.categoryIds.length; i++) {
      const categoryId = args.categoryIds[i]
      const category = await ctx.db.get(categoryId)
      
      if (category && category.menuId === args.menuId) {
        await ctx.db.patch(categoryId, {
          displayOrder: i,
          updatedAt: Date.now(),
        })
      }
    }

    return args.menuId
  },
})

// Update category metadata (called when items change)
export const updateCategoryMetadata = mutation({
  args: {
    categoryId: v.id("menuCategories"),
  },
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.categoryId)
    if (!category) {
      throw new Error("Category not found")
    }

    // Get all items in this category
    const items = await ctx.db
      .query("menuItems")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect()

    // Calculate metadata
    const itemCount = items.length
    const prices = items.filter(item => item.price !== undefined).map(item => item.price!)
    
    let averagePrice: number | undefined
    let priceRange: { min: number; max: number } | undefined

    if (prices.length > 0) {
      averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length
      priceRange = {
        min: Math.min(...prices),
        max: Math.max(...prices),
      }
    }

    await ctx.db.patch(args.categoryId, {
      metadata: {
        itemCount,
        averagePrice,
        priceRange,
      },
      updatedAt: Date.now(),
    })

    return args.categoryId
  },
})

// Get category statistics
export const getCategoryStats = query({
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

    const categories = await ctx.db
      .query("menuCategories")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .collect()

    const stats = {
      totalCategories: categories.length,
      activeCategories: categories.filter(c => c.isActive).length,
      totalItems: 0,
      categoriesWithItems: 0,
      emptyCategoriesCount: 0,
    }

    for (const category of categories) {
      const itemCount = category.metadata.itemCount
      stats.totalItems += itemCount
      
      if (itemCount > 0) {
        stats.categoriesWithItems++
      } else {
        stats.emptyCategoriesCount++
      }
    }

    return stats
  },
})