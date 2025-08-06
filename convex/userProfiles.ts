import { v } from "convex/values"
import { query, mutation } from "./_generated/server"
import { Doc, Id } from "./_generated/dataModel"

// Get or create user profile based on Clerk authentication
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    return user
  },
})

// Create a new user profile (called during onboarding)
export const createUserProfile = mutation({
  args: {
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Check if user already exists
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (existing) {
      throw new Error("User profile already exists")
    }

    const now = Date.now()
    const userId = await ctx.db.insert("userProfiles", {
      clerkId: identity.subject,
      email: args.email,
      firstName: args.firstName,
      lastName: args.lastName,
      imageUrl: args.imageUrl,
      subscriptionTier: "free",
      subscriptionStatus: "active",
      onboardingCompleted: false,
      preferences: {
        theme: "light",
        defaultLanguage: "en",
        notifications: {
          email: true,
          inApp: true,
        },
      },
      usage: {
        menusCreated: 0,
        imagesProcessed: 0,
        websitesGenerated: 0,
        currentMonthUsage: {
          menusCreated: 0,
          imagesProcessed: 0,
          resetDate: getNextMonthReset(),
        },
      },
      createdAt: now,
      updatedAt: now,
    })

    return userId
  },
})

// Update user preferences
export const updatePreferences = mutation({
  args: {
    preferences: v.object({
      theme: v.optional(v.union(v.literal("light"), v.literal("dark"))),
      defaultLanguage: v.optional(v.string()),
      notifications: v.optional(v.object({
        email: v.optional(v.boolean()),
        inApp: v.optional(v.boolean()),
      })),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    const updatedPreferences = {
      ...user.preferences,
      ...args.preferences,
    }

    if (args.preferences.notifications) {
      updatedPreferences.notifications = {
        ...user.preferences.notifications,
        ...args.preferences.notifications,
      }
    }

    await ctx.db.patch(user._id, {
      preferences: updatedPreferences,
      updatedAt: Date.now(),
    })

    return user._id
  },
})

// Complete onboarding
export const completeOnboarding = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    await ctx.db.patch(user._id, {
      onboardingCompleted: true,
      updatedAt: Date.now(),
    })

    return user._id
  },
})

// Update user subscription information
export const updateSubscription = mutation({
  args: {
    subscriptionTier: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    subscriptionStatus: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due"), v.literal("trialing")),
    subscriptionId: v.optional(v.string()),
    customerId: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    await ctx.db.patch(user._id, {
      subscriptionTier: args.subscriptionTier,
      subscriptionStatus: args.subscriptionStatus,
      subscriptionId: args.subscriptionId,
      customerId: args.customerId,
      currentPeriodEnd: args.currentPeriodEnd,
      updatedAt: Date.now(),
    })

    return user._id
  },
})

// Increment usage metrics
export const incrementUsage = mutation({
  args: {
    type: v.union(v.literal("menu"), v.literal("image"), v.literal("website")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    const now = Date.now()
    const usage = { ...user.usage }

    // Check if we need to reset monthly usage
    if (now > usage.currentMonthUsage.resetDate) {
      usage.currentMonthUsage = {
        menusCreated: 0,
        imagesProcessed: 0,
        resetDate: getNextMonthReset(),
      }
    }

    // Increment the appropriate counters
    switch (args.type) {
      case "menu":
        usage.menusCreated += 1
        usage.currentMonthUsage.menusCreated += 1
        break
      case "image":
        usage.imagesProcessed += 1
        usage.currentMonthUsage.imagesProcessed += 1
        break
      case "website":
        usage.websitesGenerated += 1
        break
    }

    await ctx.db.patch(user._id, {
      usage,
      updatedAt: now,
    })

    return user._id
  },
})

// Get user usage and limits
export const getUserUsage = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    // Get subscription limits based on tier
    const limits = getSubscriptionLimits(user.subscriptionTier)
    
    return {
      usage: user.usage,
      limits,
      tier: user.subscriptionTier,
      status: user.subscriptionStatus,
    }
  },
})

// Check if user can perform an action (within limits)
export const checkUsageLimit = query({
  args: {
    type: v.union(v.literal("menu"), v.literal("image"), v.literal("website")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    const limits = getSubscriptionLimits(user.subscriptionTier)
    const now = Date.now()
    let usage = user.usage

    // Check if we need to reset monthly usage
    if (now > usage.currentMonthUsage.resetDate) {
      usage = {
        ...usage,
        currentMonthUsage: {
          menusCreated: 0,
          imagesProcessed: 0,
          resetDate: getNextMonthReset(),
        },
      }
    }

    let canPerform = true
    let currentUsage = 0
    let limit = 0

    switch (args.type) {
      case "menu":
        currentUsage = usage.menusCreated
        limit = limits.maxMenus
        canPerform = limit === -1 || currentUsage < limit
        break
      case "image":
        currentUsage = usage.currentMonthUsage.imagesProcessed
        limit = limits.maxImagesPerMonth
        canPerform = limit === -1 || currentUsage < limit
        break
      case "website":
        currentUsage = usage.websitesGenerated
        limit = limits.maxWebsites
        canPerform = limit === -1 || currentUsage < limit
        break
    }

    return {
      canPerform,
      currentUsage,
      limit,
      remaining: limit === -1 ? -1 : Math.max(0, limit - currentUsage),
    }
  },
})

// Utility function to get next month reset timestamp
function getNextMonthReset(): number {
  const now = new Date()
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return nextMonth.getTime()
}

// Utility function to get subscription limits
function getSubscriptionLimits(tier: "free" | "pro" | "enterprise") {
  switch (tier) {
    case "free":
      return {
        maxMenus: 3,
        maxImagesPerMonth: 10,
        maxWebsites: 1,
        customDomain: false,
        premiumThemes: false,
        analytics: false,
        apiAccess: false,
        prioritySupport: false,
      }
    case "pro":
      return {
        maxMenus: 50,
        maxImagesPerMonth: 200,
        maxWebsites: 10,
        customDomain: true,
        premiumThemes: true,
        analytics: true,
        apiAccess: true,
        prioritySupport: false,
      }
    case "enterprise":
      return {
        maxMenus: -1, // unlimited
        maxImagesPerMonth: -1, // unlimited
        maxWebsites: -1, // unlimited
        customDomain: true,
        premiumThemes: true,
        analytics: true,
        apiAccess: true,
        prioritySupport: true,
      }
    default:
      return {
        maxMenus: 3,
        maxImagesPerMonth: 10,
        maxWebsites: 1,
        customDomain: false,
        premiumThemes: false,
        analytics: false,
        apiAccess: false,
        prioritySupport: false,
      }
  }
}