import { v } from "convex/values"
import { query, mutation, action } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get all websites for the current user
export const getUserWebsites = query({
  args: {
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("unpublished"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let query = ctx.db
      .query("websites")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))

    if (args.status) {
      query = ctx.db
        .query("websites")
        .withIndex("by_status", (q) => q.eq("status", args.status))
        .filter((q) => q.eq(q.field("clerkId"), identity.subject))
    }

    const websites = await query.order("desc").take(args.limit ?? 50)
    return websites
  },
})

// Get a specific website with full details
export const getWebsite = query({
  args: { websiteId: v.id("websites") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    // Check ownership
    if (website.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Get associated menu
    const menu = await ctx.db.get(website.menuId)
    
    // Get theme details
    const theme = await ctx.db.get(website.themeId)

    return {
      ...website,
      menu,
      theme,
    }
  },
})

// Get website by slug (public endpoint)
export const getWebsiteBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const website = await ctx.db
      .query("websites")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique()

    if (!website) {
      throw new Error("Website not found")
    }

    // Only return published websites for public access
    if (website.status !== "published") {
      throw new Error("Website not available")
    }

    // Get associated menu with full details
    const menuWithDetails = await ctx.runQuery(api.menus.getMenuWithDetails, { 
      menuId: website.menuId 
    })

    // Get theme
    const theme = await ctx.db.get(website.themeId)

    // Update view count
    await ctx.runMutation(api.websites.incrementViews, { websiteId: website._id })

    return {
      ...website,
      menu: menuWithDetails,
      theme,
    }
  },
})

// Create a new website
export const createWebsite = mutation({
  args: {
    menuId: v.id("menus"),
    name: v.string(),
    slug: v.string(),
    themeId: v.id("themes"),
    businessInfo: v.object({
      name: v.string(),
      description: v.optional(v.string()),
      address: v.optional(v.string()),
      phone: v.optional(v.string()),
      email: v.optional(v.string()),
    }),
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
    const usageCheck = await ctx.runQuery(api.userProfiles.checkUsageLimit, { type: "website" })
    if (!usageCheck.canPerform) {
      throw new Error(`Website limit reached. Current: ${usageCheck.currentUsage}, Limit: ${usageCheck.limit}`)
    }

    // Verify menu ownership
    const menu = await ctx.db.get(args.menuId)
    if (!menu || menu.clerkId !== identity.subject) {
      throw new Error("Menu not found or access denied")
    }

    // Verify theme exists
    const theme = await ctx.db.get(args.themeId)
    if (!theme) {
      throw new Error("Theme not found")
    }

    // Check if theme is premium and user has access
    if (theme.isPremium) {
      const limits = await ctx.runQuery(api.userProfiles.getUserUsage)
      if (!limits.limits.premiumThemes) {
        throw new Error("Premium theme requires Pro subscription")
      }
    }

    // Check if slug is available
    const existingWebsite = await ctx.db
      .query("websites")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique()

    if (existingWebsite) {
      throw new Error("Slug already taken")
    }

    const now = Date.now()
    const websiteId = await ctx.db.insert("websites", {
      userId: user._id,
      clerkId: identity.subject,
      menuId: args.menuId,
      name: args.name,
      slug: args.slug,
      domain: undefined,
      status: "draft",
      themeId: args.themeId,
      customization: {
        logo: undefined,
        favicon: undefined,
        colors: theme.defaultColors,
        fonts: theme.defaultFonts,
        layout: {
          headerStyle: "minimal",
          menuLayout: "grid",
          showSearch: theme.layoutOptions.hasSearch,
          showFilters: theme.layoutOptions.hasFilters,
          showCart: theme.layoutOptions.hasCart,
        },
      },
      seo: {
        title: args.businessInfo.name,
        description: args.businessInfo.description || `${args.businessInfo.name} menu`,
        keywords: ["menu", "restaurant", "food"],
        ogImage: undefined,
      },
      businessInfo: {
        ...args.businessInfo,
        hours: undefined,
        socialLinks: undefined,
      },
      analytics: {
        googleAnalyticsId: undefined,
        facebookPixelId: undefined,
        enableTracking: false,
      },
      deployment: {
        status: "never_deployed",
        provider: undefined,
        deploymentId: undefined,
        liveUrl: undefined,
        previewUrl: undefined,
        lastDeployedAt: undefined,
        deploymentTimeMs: undefined,
        buildTimeMs: undefined,
        errorMessage: undefined,
        sslEnabled: undefined,
        customDomainStatus: undefined,
        autoRedeploy: false,
      },
      performance: {
        views: 0,
        uniqueVisitors: 0,
        lastViewed: undefined,
        generationTimeMs: undefined,
        siteSize: undefined,
        lighthouse: undefined,
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: undefined,
    })

    // Increment usage
    await ctx.runMutation(api.userProfiles.incrementUsage, { type: "website" })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "website_created",
      resourceType: "website",
      resourceId: websiteId,
      details: {
        description: `Created website: ${args.name} (${args.slug})`,
        metadata: { businessName: args.businessInfo.name, theme: theme.name },
        success: true,
      },
    })

    return websiteId
  },
})

// Update website configuration
export const updateWebsite = mutation({
  args: {
    websiteId: v.id("websites"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    domain: v.optional(v.string()),
    themeId: v.optional(v.id("themes")),
    customization: v.optional(v.object({
      logo: v.optional(v.string()),
      favicon: v.optional(v.string()),
      colors: v.optional(v.object({
        primary: v.optional(v.string()),
        secondary: v.optional(v.string()),
        accent: v.optional(v.string()),
        background: v.optional(v.string()),
        text: v.optional(v.string()),
      })),
      fonts: v.optional(v.object({
        heading: v.optional(v.string()),
        body: v.optional(v.string()),
      })),
      layout: v.optional(v.object({
        headerStyle: v.optional(v.union(v.literal("minimal"), v.literal("centered"), v.literal("split"))),
        menuLayout: v.optional(v.union(v.literal("grid"), v.literal("list"), v.literal("cards"))),
        showSearch: v.optional(v.boolean()),
        showFilters: v.optional(v.boolean()),
        showCart: v.optional(v.boolean()),
      })),
    })),
    seo: v.optional(v.object({
      title: v.optional(v.string()),
      description: v.optional(v.string()),
      keywords: v.optional(v.array(v.string())),
      ogImage: v.optional(v.string()),
    })),
    businessInfo: v.optional(v.object({
      name: v.optional(v.string()),
      description: v.optional(v.string()),
      address: v.optional(v.string()),
      phone: v.optional(v.string()),
      email: v.optional(v.string()),
      hours: v.optional(v.object({
        monday: v.optional(v.object({ open: v.string(), close: v.string() })),
        tuesday: v.optional(v.object({ open: v.string(), close: v.string() })),
        wednesday: v.optional(v.object({ open: v.string(), close: v.string() })),
        thursday: v.optional(v.object({ open: v.string(), close: v.string() })),
        friday: v.optional(v.object({ open: v.string(), close: v.string() })),
        saturday: v.optional(v.object({ open: v.string(), close: v.string() })),
        sunday: v.optional(v.object({ open: v.string(), close: v.string() })),
      })),
      socialLinks: v.optional(v.object({
        facebook: v.optional(v.string()),
        instagram: v.optional(v.string()),
        twitter: v.optional(v.string()),
        tiktok: v.optional(v.string()),
        website: v.optional(v.string()),
      })),
    })),
    analytics: v.optional(v.object({
      googleAnalyticsId: v.optional(v.string()),
      facebookPixelId: v.optional(v.string()),
      enableTracking: v.optional(v.boolean()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    // Check ownership
    if (website.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    const updateData: any = {
      updatedAt: Date.now(),
    }

    // Update simple fields
    if (args.name !== undefined) updateData.name = args.name
    if (args.domain !== undefined) updateData.domain = args.domain

    // Handle slug update (check availability)
    if (args.slug !== undefined && args.slug !== website.slug) {
      const existingWebsite = await ctx.db
        .query("websites")
        .withIndex("by_slug", (q) => q.eq("slug", args.slug))
        .unique()

      if (existingWebsite) {
        throw new Error("Slug already taken")
      }
      updateData.slug = args.slug
    }

    // Handle theme change
    if (args.themeId !== undefined && args.themeId !== website.themeId) {
      const theme = await ctx.db.get(args.themeId)
      if (!theme) {
        throw new Error("Theme not found")
      }

      // Check premium theme access
      if (theme.isPremium) {
        const limits = await ctx.runQuery(api.userProfiles.getUserUsage)
        if (!limits.limits.premiumThemes) {
          throw new Error("Premium theme requires Pro subscription")
        }
      }

      updateData.themeId = args.themeId
      // Reset colors and fonts to theme defaults
      updateData.customization = {
        ...website.customization,
        colors: theme.defaultColors,
        fonts: theme.defaultFonts,
      }
    }

    // Handle nested object updates
    if (args.customization !== undefined) {
      updateData.customization = {
        ...website.customization,
        ...args.customization,
      }

      // Merge nested objects properly
      if (args.customization.colors) {
        updateData.customization.colors = {
          ...website.customization.colors,
          ...args.customization.colors,
        }
      }
      if (args.customization.fonts) {
        updateData.customization.fonts = {
          ...website.customization.fonts,
          ...args.customization.fonts,
        }
      }
      if (args.customization.layout) {
        updateData.customization.layout = {
          ...website.customization.layout,
          ...args.customization.layout,
        }
      }
    }

    if (args.seo !== undefined) {
      updateData.seo = {
        ...website.seo,
        ...args.seo,
      }
    }

    if (args.businessInfo !== undefined) {
      updateData.businessInfo = {
        ...website.businessInfo,
        ...args.businessInfo,
      }

      // Handle nested objects
      if (args.businessInfo.hours) {
        updateData.businessInfo.hours = {
          ...website.businessInfo.hours,
          ...args.businessInfo.hours,
        }
      }
      if (args.businessInfo.socialLinks) {
        updateData.businessInfo.socialLinks = {
          ...website.businessInfo.socialLinks,
          ...args.businessInfo.socialLinks,
        }
      }
    }

    if (args.analytics !== undefined) {
      updateData.analytics = {
        ...website.analytics,
        ...args.analytics,
      }
    }

    await ctx.db.patch(args.websiteId, updateData)

    return args.websiteId
  },
})

// Update website status
export const updateWebsiteStatus = mutation({
  args: {
    websiteId: v.id("websites"),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("unpublished")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    // Check ownership
    if (website.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    const updateData: any = {
      status: args.status,
      updatedAt: Date.now(),
    }

    // Set publishedAt timestamp when publishing
    if (args.status === "published" && website.status !== "published") {
      updateData.publishedAt = Date.now()
    }

    await ctx.db.patch(args.websiteId, updateData)

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "website_status_updated",
      resourceType: "website",
      resourceId: args.websiteId,
      details: {
        description: `Website status changed to ${args.status}`,
        metadata: { 
          previousStatus: website.status, 
          newStatus: args.status,
          slug: website.slug,
        },
        success: true,
      },
    })

    return args.websiteId
  },
})

// Delete website
export const deleteWebsite = mutation({
  args: { websiteId: v.id("websites") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    // Check ownership
    if (website.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Delete the website
    await ctx.db.delete(args.websiteId)

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "website_deleted",
      resourceType: "website",
      resourceId: args.websiteId,
      details: {
        description: `Deleted website: ${website.name} (${website.slug})`,
        metadata: { 
          websiteName: website.name,
          slug: website.slug,
          views: website.performance.views,
        },
        success: true,
      },
    })

    return args.websiteId
  },
})

// Increment view count (for analytics)
export const incrementViews = mutation({
  args: { 
    websiteId: v.id("websites"),
    isUniqueVisitor: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      return // Silently fail for missing websites
    }

    const updateData: any = {
      performance: {
        ...website.performance,
        views: website.performance.views + 1,
        lastViewed: Date.now(),
      },
    }

    if (args.isUniqueVisitor) {
      updateData.performance.uniqueVisitors = website.performance.uniqueVisitors + 1
    }

    await ctx.db.patch(args.websiteId, updateData)

    return args.websiteId
  },
})

// Check slug availability
export const checkSlugAvailability = query({
  args: { 
    slug: v.string(),
    excludeWebsiteId: v.optional(v.id("websites")), // For updates
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("websites")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique()

    if (!existing) {
      return { available: true }
    }

    if (args.excludeWebsiteId && existing._id === args.excludeWebsiteId) {
      return { available: true }
    }

    return { available: false, existingWebsiteId: existing._id }
  },
})

// Generate website preview (for testing themes/customizations)
export const generatePreview = action({
  args: { websiteId: v.id("websites") },
  handler: async (ctx, args) => {
    const startTime = Date.now()

    try {
      const website = await ctx.runQuery(api.websites.getWebsite, { websiteId: args.websiteId })
      if (!website) {
        throw new Error("Website not found")
      }

      // Here you would integrate with your static site generator
      // For now, we'll simulate the generation process
      await simulateWebsiteGeneration(website)

      const generationTime = Date.now() - startTime

      // Update generation time
      await ctx.runMutation(api.websites.updateGenerationTime, {
        websiteId: args.websiteId,
        generationTimeMs: generationTime,
      })

      return { 
        success: true, 
        generationTimeMs: generationTime,
        previewUrl: `https://preview.yourdomain.com/${website.slug}`,
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error"
      
      // Log the error
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "website_generation_failed",
        resourceType: "website",
        resourceId: args.websiteId,
        details: {
          description: "Failed to generate website preview",
          metadata: { error: errorMessage },
          success: false,
          errorMessage,
          duration: Date.now() - startTime,
        },
      })

      throw error
    }
  },
})

// Update generation time (internal helper)
export const updateGenerationTime = mutation({
  args: {
    websiteId: v.id("websites"),
    generationTimeMs: v.number(),
  },
  handler: async (ctx, args) => {
    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    await ctx.db.patch(args.websiteId, {
      performance: {
        ...website.performance,
        generationTimeMs: args.generationTimeMs,
      },
      updatedAt: Date.now(),
    })

    return args.websiteId
  },
})

// Get website analytics
export const getWebsiteAnalytics = query({
  args: { websiteId: v.id("websites") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    // Check ownership
    if (website.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    // Check if user has analytics access
    const limits = await ctx.runQuery(api.userProfiles.getUserUsage)
    if (!limits.limits.analytics) {
      throw new Error("Analytics requires Pro subscription")
    }

    return {
      performance: website.performance,
      status: website.status,
      publishedAt: website.publishedAt,
      lastUpdated: website.updatedAt,
      slug: website.slug,
      domain: website.domain,
    }
  },
})

// Search websites
export const searchWebsites = query({
  args: {
    query: v.string(),
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("unpublished"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let websites = await ctx.db
      .query("websites")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .collect()

    // Apply status filter
    if (args.status) {
      websites = websites.filter(website => website.status === args.status)
    }

    // Apply text search
    const queryLower = args.query.toLowerCase()
    websites = websites.filter(website => 
      website.name.toLowerCase().includes(queryLower) ||
      website.slug.toLowerCase().includes(queryLower) ||
      website.businessInfo.name.toLowerCase().includes(queryLower) ||
      (website.businessInfo.description && website.businessInfo.description.toLowerCase().includes(queryLower))
    )

    return websites
  },
})

// Helper function to simulate website generation
async function simulateWebsiteGeneration(website: any) {
  // Simulate processing time based on menu complexity
  const baseTime = 1000 // 1 second base
  const itemFactor = (website.menu?.metadata?.totalItems || 0) * 50 // 50ms per item
  const imageFactor = website.customization.logo ? 500 : 0 // 500ms if logo processing needed
  
  const totalTime = baseTime + itemFactor + imageFactor
  
  await new Promise(resolve => setTimeout(resolve, Math.min(totalTime, 5000))) // Cap at 5 seconds
}