import { query } from "./_generated/server"
import { v } from "convex/values"

// Dashboard overview statistics
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }
    const userId = identity.subject

    // Get user profile to validate user exists
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", userId))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    // Get stats
    const [menus, websites, images, activityLogs] = await Promise.all([
      ctx.db
        .query("menus")
        .withIndex("by_user", (q) => q.eq("userId", userProfile._id))
        .collect(),
      ctx.db
        .query("websites")
        .withIndex("by_user", (q) => q.eq("userId", userProfile._id))
        .collect(),
      ctx.db
        .query("menuImages")
        .withIndex("by_user", (q) => q.eq("userId", userProfile._id))
        .collect(),
      ctx.db
        .query("activityLogs")
        .withIndex("by_user", (q) => q.eq("userId", userProfile._id))
        .order("desc")
        .take(10)
    ])

    // Calculate monthly stats
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const monthlyImages = images.filter(img => {
      const createdDate = new Date(img.createdAt)
      return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear
    })

    return {
      totalMenus: menus.length,
      totalWebsites: websites.filter(w => w.status === 'published').length,
      totalImages: images.length,
      processingImages: images.filter(img => img.status === 'processing').length,
      monthlyUploads: monthlyImages.length,
      recentActivity: activityLogs.map(log => ({
        id: log._id,
        type: log.action,
        title: log.details.description,
        timestamp: new Date(log.timestamp).toISOString(),
        status: log.details.success ? 'completed' : 'failed'
      }))
    }
  }
})

// Get user menus with pagination and filtering
export const getUserMenus = query({
  args: {
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
    limit: v.optional(v.number()),
    paginationOpts: v.optional(v.object({ cursor: v.string(), id: v.id("menus") }))
  },
  handler: async (ctx, { status, limit = 20 }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }
    const userId = identity.subject

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", userId))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    let query = ctx.db
      .query("menus")
      .withIndex("by_user", (q) => q.eq("userId", userProfile._id))

    if (status) {
      query = ctx.db
        .query("menus")
        .withIndex("by_user_and_status", (q) => 
          q.eq("userId", userProfile._id).eq("status", status)
        )
    }

    const menus = await query
      .order("desc")
      .take(limit)

    // Get associated websites for each menu
    const menusWithWebsites = await Promise.all(
      menus.map(async (menu) => {
        const website = await ctx.db
          .query("websites")
          .withIndex("by_menu", (q) => q.eq("menuId", menu._id))
          .first()

        return {
          ...menu,
          hasWebsite: !!website,
          websiteStatus: website?.status
        }
      })
    )

    return menusWithWebsites
  }
})

// Get user websites
export const getUserWebsites = query({
  args: {
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("unpublished"))),
    limit: v.optional(v.number())
  },
  handler: async (ctx, { status, limit = 20 }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }
    const userId = identity.subject

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", userId))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    let query = ctx.db
      .query("websites")
      .withIndex("by_user", (q) => q.eq("userId", userProfile._id))

    if (status) {
      query = ctx.db
        .query("websites")
        .withIndex("by_status", (q) => q.eq("status", status))
        .filter((q) => q.eq(q.field("userId"), userProfile._id))
    }

    const websites = await query
      .order("desc")
      .take(limit)

    // Get associated menu and theme info
    const websitesWithDetails = await Promise.all(
      websites.map(async (website) => {
        const [menu, theme] = await Promise.all([
          ctx.db.get(website.menuId),
          ctx.db.get(website.themeId)
        ])

        return {
          ...website,
          menuName: menu?.name || "Unknown Menu",
          themeName: theme?.displayName || "Unknown Theme"
        }
      })
    )

    return websitesWithDetails
  }
})

// Get user images
export const getUserImages = query({
  args: {
    status: v.optional(v.union(
      v.literal("uploaded"), 
      v.literal("processing"), 
      v.literal("completed"), 
      v.literal("failed")
    )),
    limit: v.optional(v.number())
  },
  handler: async (ctx, { status, limit = 50 }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }
    const userId = identity.subject

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", userId))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    let query = ctx.db
      .query("menuImages")
      .withIndex("by_user", (q) => q.eq("userId", userProfile._id))

    if (status) {
      query = ctx.db
        .query("menuImages")
        .withIndex("by_user_and_status", (q) => 
          q.eq("userId", userProfile._id).eq("status", status)
        )
    }

    const images = await query
      .order("desc")
      .take(limit)

    // Get associated menu info for completed images
    const imagesWithMenus = await Promise.all(
      images.map(async (image) => {
        let menuName = null
        
        // Find menu that was created from this image
        if (image.status === 'completed') {
          const menu = await ctx.db
            .query("menus")
            .withIndex("by_image", (q) => q.eq("imageId", image._id))
            .first()
          
          if (menu) {
            menuName = menu.name
          }
        }

        // Generate preview URL if file exists in storage
        let previewUrl = null
        try {
          previewUrl = await ctx.storage.getUrl(image.storageId)
        } catch (error) {
          // File might not exist or be accessible
          console.warn("Could not get preview URL for image:", image._id)
        }

        return {
          ...image,
          menuName,
          previewUrl
        }
      })
    )

    return imagesWithMenus
  }
})

// Get user profile and subscription info
export const getUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }
    const userId = identity.subject

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", userId))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    // Get subscription info
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", userProfile._id))
      .first()

    // Get usage tracking for current month
    const currentPeriod = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
    const usageTracking = await ctx.db
      .query("usageTracking")
      .withIndex("by_user_period", (q) => 
        q.eq("userId", userProfile._id).eq("period", currentPeriod)
      )
      .first()

    return {
      profile: userProfile,
      subscription,
      usage: usageTracking?.metrics || {
        menusCreated: 0,
        imagesProcessed: 0,
        websitesGenerated: 0,
        apiCalls: 0,
        storageUsedMB: 0,
        bandwidthUsedMB: 0
      },
      limits: usageTracking?.limits || subscription?.features || {
        maxMenus: 3,
        maxImagesPerMonth: 10,
        maxWebsites: 1,
        maxApiCalls: 100,
        maxStorageMB: 100,
        maxBandwidthMB: 1000
      }
    }
  }
})