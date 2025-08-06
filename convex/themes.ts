import { v } from "convex/values"
import { query, mutation } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get all available themes
export const getAllThemes = query({
  args: {
    category: v.optional(v.union(
      v.literal("restaurant"),
      v.literal("cafe"),
      v.literal("bakery"),
      v.literal("bar"),
      v.literal("food-truck"),
      v.literal("fine-dining"),
      v.literal("casual"),
      v.literal("modern"),
      v.literal("classic")
    )),
    includeInactive: v.optional(v.boolean()),
    premiumOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("themes")

    if (args.category) {
      query = ctx.db.query("themes").withIndex("by_category", (q) => q.eq("category", args.category))
    }

    let themes = await query.collect()

    // Filter active themes unless explicitly requested
    if (!args.includeInactive) {
      themes = themes.filter(theme => theme.isActive)
    }

    // Filter premium themes if requested
    if (args.premiumOnly) {
      themes = themes.filter(theme => theme.isPremium)
    }

    // Sort by usage count (most popular first)
    themes.sort((a, b) => b.metadata.usageCount - a.metadata.usageCount)

    return themes
  },
})

// Get available themes for user (considering subscription)
export const getAvailableThemes = query({
  args: {
    category: v.optional(v.union(
      v.literal("restaurant"),
      v.literal("cafe"),
      v.literal("bakery"),
      v.literal("bar"),
      v.literal("food-truck"),
      v.literal("fine-dining"),
      v.literal("casual"),
      v.literal("modern"),
      v.literal("classic")
    )),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user subscription info
    const userUsage = await ctx.runQuery(api.userProfiles.getUserUsage)
    const hasPremiumAccess = userUsage.limits.premiumThemes

    let query = ctx.db.query("themes").withIndex("by_active", (q) => q.eq("isActive", true))

    if (args.category) {
      query = ctx.db.query("themes")
        .withIndex("by_category", (q) => q.eq("category", args.category))
        .filter((q) => q.eq(q.field("isActive"), true))
    }

    let themes = await query.collect()

    // Filter premium themes based on user's subscription
    if (!hasPremiumAccess) {
      themes = themes.filter(theme => !theme.isPremium)
    }

    // Sort by usage count (most popular first)
    themes.sort((a, b) => b.metadata.usageCount - a.metadata.usageCount)

    return themes.map(theme => ({
      ...theme,
      available: !theme.isPremium || hasPremiumAccess,
    }))
  },
})

// Get a specific theme
export const getTheme = query({
  args: { themeId: v.id("themes") },
  handler: async (ctx, args) => {
    const theme = await ctx.db.get(args.themeId)
    if (!theme) {
      throw new Error("Theme not found")
    }

    if (!theme.isActive) {
      throw new Error("Theme not available")
    }

    return theme
  },
})

// Increment theme usage count (called when theme is used)
export const incrementThemeUsage = mutation({
  args: { themeId: v.id("themes") },
  handler: async (ctx, args) => {
    const theme = await ctx.db.get(args.themeId)
    if (!theme) {
      return // Silently fail if theme not found
    }

    await ctx.db.patch(args.themeId, {
      metadata: {
        ...theme.metadata,
        usageCount: theme.metadata.usageCount + 1,
      },
      updatedAt: Date.now(),
    })

    return args.themeId
  },
})

// Get theme categories with counts
export const getThemeCategories = query({
  args: {},
  handler: async (ctx) => {
    const themes = await ctx.db
      .query("themes")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect()

    const categories: Record<string, { count: number; premiumCount: number; themes: any[] }> = {}

    themes.forEach(theme => {
      if (!categories[theme.category]) {
        categories[theme.category] = { count: 0, premiumCount: 0, themes: [] }
      }
      
      categories[theme.category].count++
      if (theme.isPremium) {
        categories[theme.category].premiumCount++
      }
      categories[theme.category].themes.push({
        _id: theme._id,
        name: theme.name,
        displayName: theme.displayName,
        isPremium: theme.isPremium,
        previewImageUrl: theme.previewImageUrl,
        usageCount: theme.metadata.usageCount,
      })
    })

    // Sort themes within each category by usage
    Object.values(categories).forEach(category => {
      category.themes.sort((a, b) => b.usageCount - a.usageCount)
    })

    return categories
  },
})

// Search themes
export const searchThemes = query({
  args: {
    query: v.string(),
    filters: v.optional(v.object({
      category: v.optional(v.string()),
      isPremium: v.optional(v.boolean()),
      features: v.optional(v.array(v.string())), // Features that must be included
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user subscription info
    const userUsage = await ctx.runQuery(api.userProfiles.getUserUsage)
    const hasPremiumAccess = userUsage.limits.premiumThemes

    let themes = await ctx.db
      .query("themes")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect()

    // Apply filters
    if (args.filters) {
      if (args.filters.category) {
        themes = themes.filter(theme => theme.category === args.filters!.category)
      }
      
      if (args.filters.isPremium !== undefined) {
        themes = themes.filter(theme => theme.isPremium === args.filters!.isPremium)
      }

      if (args.filters.features && args.filters.features.length > 0) {
        themes = themes.filter(theme => 
          args.filters!.features!.every(feature => 
            theme.features.includes(feature)
          )
        )
      }
    }

    // Filter premium themes based on user's subscription
    if (!hasPremiumAccess) {
      themes = themes.filter(theme => !theme.isPremium)
    }

    // Apply text search
    const queryLower = args.query.toLowerCase()
    if (queryLower) {
      themes = themes.filter(theme => 
        theme.name.toLowerCase().includes(queryLower) ||
        theme.displayName.toLowerCase().includes(queryLower) ||
        theme.description.toLowerCase().includes(queryLower) ||
        theme.features.some(feature => feature.toLowerCase().includes(queryLower)) ||
        theme.metadata.tags.some(tag => tag.toLowerCase().includes(queryLower))
      )
    }

    // Sort by relevance (usage count for now)
    themes.sort((a, b) => b.metadata.usageCount - a.metadata.usageCount)

    return themes.map(theme => ({
      ...theme,
      available: !theme.isPremium || hasPremiumAccess,
    }))
  },
})

// Get popular themes
export const getPopularThemes = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user subscription info
    const userUsage = await ctx.runQuery(api.userProfiles.getUserUsage)
    const hasPremiumAccess = userUsage.limits.premiumThemes

    let themes = await ctx.db
      .query("themes")
      .withIndex("by_usage", (q) => q.gt("metadata.usageCount", 0))
      .order("desc")
      .take(args.limit || 12)

    // Filter active themes and respect premium access
    themes = themes.filter(theme => {
      if (!theme.isActive) return false
      if (theme.isPremium && !hasPremiumAccess) return false
      return true
    })

    return themes.map(theme => ({
      ...theme,
      available: !theme.isPremium || hasPremiumAccess,
    }))
  },
})

// Get recommended themes for a menu
export const getRecommendedThemes = query({
  args: { menuId: v.id("menus") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get menu details
    const menu = await ctx.db.get(args.menuId)
    if (!menu || menu.clerkId !== identity.subject) {
      throw new Error("Menu not found or access denied")
    }

    // Get user subscription info
    const userUsage = await ctx.runQuery(api.userProfiles.getUserUsage)
    const hasPremiumAccess = userUsage.limits.premiumThemes

    // Get themes that match the menu's cuisine/style
    let recommendedThemes: Doc<"themes">[] = []

    // Try to match by cuisine first
    if (menu.cuisine) {
      const cuisineCategory = mapCuisineToThemeCategory(menu.cuisine)
      if (cuisineCategory) {
        const categoryThemes = await ctx.db
          .query("themes")
          .withIndex("by_category", (q) => q.eq("category", cuisineCategory))
          .filter((q) => q.eq(q.field("isActive"), true))
          .take(6)
        
        recommendedThemes.push(...categoryThemes)
      }
    }

    // Fill with popular themes if we don't have enough recommendations
    if (recommendedThemes.length < 6) {
      const popularThemes = await ctx.db
        .query("themes")
        .withIndex("by_usage", (q) => q.gt("metadata.usageCount", 0))
        .filter((q) => q.eq(q.field("isActive"), true))
        .order("desc")
        .take(6 - recommendedThemes.length)
      
      recommendedThemes.push(...popularThemes)
    }

    // Remove duplicates and filter premium themes
    const uniqueThemes = Array.from(
      new Map(recommendedThemes.map(theme => [theme._id, theme])).values()
    ).filter(theme => !theme.isPremium || hasPremiumAccess)

    return uniqueThemes.map(theme => ({
      ...theme,
      available: !theme.isPremium || hasPremiumAccess,
      recommended: true,
    }))
  },
})

// Admin function to create a new theme (would be restricted to admin users)
export const createTheme = mutation({
  args: {
    name: v.string(),
    displayName: v.string(),
    description: v.string(),
    category: v.union(
      v.literal("restaurant"),
      v.literal("cafe"),
      v.literal("bakery"),
      v.literal("bar"),
      v.literal("food-truck"),
      v.literal("fine-dining"),
      v.literal("casual"),
      v.literal("modern"),
      v.literal("classic")
    ),
    isPremium: v.boolean(),
    previewImageUrl: v.string(),
    previewUrl: v.optional(v.string()),
    features: v.array(v.string()),
    defaultColors: v.object({
      primary: v.string(),
      secondary: v.string(),
      accent: v.string(),
      background: v.string(),
      text: v.string(),
    }),
    defaultFonts: v.object({
      heading: v.string(),
      body: v.string(),
    }),
    layoutOptions: v.object({
      supportedHeaderStyles: v.array(v.string()),
      supportedMenuLayouts: v.array(v.string()),
      hasSearch: v.boolean(),
      hasFilters: v.boolean(),
      hasCart: v.boolean(),
      isResponsive: v.boolean(),
    }),
    metadata: v.object({
      version: v.string(),
      author: v.string(),
      tags: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    // TODO: Add admin role check
    // const identity = await ctx.auth.getUserIdentity()
    // if (!identity || !isAdmin(identity)) {
    //   throw new Error("Admin access required")
    // }

    const now = Date.now()
    const themeId = await ctx.db.insert("themes", {
      name: args.name,
      displayName: args.displayName,
      description: args.description,
      category: args.category,
      isActive: true,
      isPremium: args.isPremium,
      previewImageUrl: args.previewImageUrl,
      previewUrl: args.previewUrl,
      features: args.features,
      defaultColors: args.defaultColors,
      defaultFonts: args.defaultFonts,
      layoutOptions: args.layoutOptions,
      metadata: {
        ...args.metadata,
        usageCount: 0,
        rating: undefined,
      },
      createdAt: now,
      updatedAt: now,
    })

    return themeId
  },
})

// Admin function to update theme
export const updateTheme = mutation({
  args: {
    themeId: v.id("themes"),
    updates: v.object({
      displayName: v.optional(v.string()),
      description: v.optional(v.string()),
      isActive: v.optional(v.boolean()),
      isPremium: v.optional(v.boolean()),
      previewImageUrl: v.optional(v.string()),
      previewUrl: v.optional(v.string()),
      features: v.optional(v.array(v.string())),
      metadata: v.optional(v.object({
        version: v.optional(v.string()),
        author: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
        rating: v.optional(v.number()),
      })),
    }),
  },
  handler: async (ctx, args) => {
    // TODO: Add admin role check
    
    const theme = await ctx.db.get(args.themeId)
    if (!theme) {
      throw new Error("Theme not found")
    }

    const updateData: any = {
      updatedAt: Date.now(),
      ...args.updates,
    }

    if (args.updates.metadata) {
      updateData.metadata = {
        ...theme.metadata,
        ...args.updates.metadata,
      }
    }

    await ctx.db.patch(args.themeId, updateData)

    return args.themeId
  },
})

// Get theme usage statistics
export const getThemeStats = query({
  args: {},
  handler: async (ctx) => {
    const themes = await ctx.db.query("themes").collect()

    const stats = {
      totalThemes: themes.length,
      activeThemes: themes.filter(t => t.isActive).length,
      premiumThemes: themes.filter(t => t.isPremium).length,
      totalUsage: themes.reduce((sum, t) => sum + t.metadata.usageCount, 0),
      categoryBreakdown: {} as Record<string, number>,
      popularThemes: [] as any[],
    }

    // Category breakdown
    themes.forEach(theme => {
      stats.categoryBreakdown[theme.category] = (stats.categoryBreakdown[theme.category] || 0) + 1
    })

    // Most popular themes
    stats.popularThemes = themes
      .filter(t => t.isActive)
      .sort((a, b) => b.metadata.usageCount - a.metadata.usageCount)
      .slice(0, 10)
      .map(theme => ({
        id: theme._id,
        name: theme.displayName,
        category: theme.category,
        usageCount: theme.metadata.usageCount,
        isPremium: theme.isPremium,
      }))

    return stats
  },
})

// Helper function to map cuisine to theme category
function mapCuisineToThemeCategory(cuisine: string): string | null {
  const cuisineMap: Record<string, string> = {
    "italian": "restaurant",
    "french": "fine-dining",
    "american": "casual",
    "mexican": "restaurant",
    "asian": "restaurant",
    "japanese": "restaurant",
    "chinese": "restaurant",
    "thai": "restaurant",
    "indian": "restaurant",
    "mediterranean": "restaurant",
    "pizza": "casual",
    "burger": "casual",
    "sandwich": "casual",
    "coffee": "cafe",
    "bakery": "bakery",
    "dessert": "bakery",
    "bar": "bar",
    "pub": "bar",
    "fine-dining": "fine-dining",
    "fast-food": "casual",
    "street-food": "food-truck",
  }

  return cuisineMap[cuisine.toLowerCase()] || null
}