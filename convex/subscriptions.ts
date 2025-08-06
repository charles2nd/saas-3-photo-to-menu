import { v } from "convex/values"
import { query, mutation, action } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get current user's subscription
export const getCurrentSubscription = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique()

    return subscription
  },
})

// Get subscription by Stripe subscription ID
export const getSubscriptionByStripeId = query({
  args: { stripeSubscriptionId: v.string() },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_stripe_subscription", (q) => q.eq("stripeSubscriptionId", args.stripeSubscriptionId))
      .unique()

    return subscription
  },
})

// Create or update subscription (called from webhooks)
export const createOrUpdateSubscription = mutation({
  args: {
    clerkId: v.string(),
    stripeSubscriptionId: v.string(),
    stripeCustomerId: v.string(),
    stripePriceId: v.string(),
    tier: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    status: v.union(
      v.literal("trialing"),
      v.literal("active"),
      v.literal("canceled"),
      v.literal("incomplete"),
      v.literal("incomplete_expired"),
      v.literal("past_due"),
      v.literal("unpaid")
    ),
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
    canceledAt: v.optional(v.number()),
    cancelAtPeriodEnd: v.boolean(),
    trialStart: v.optional(v.number()),
    trialEnd: v.optional(v.number()),
    billingCycle: v.union(v.literal("monthly"), v.literal("yearly")),
    amount: v.number(),
    currency: v.string(),
    metadata: v.optional(v.object({
      source: v.optional(v.string()),
      couponId: v.optional(v.string()),
      discountAmount: v.optional(v.number()),
      referralCode: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    // Check if subscription already exists
    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_stripe_subscription", (q) => q.eq("stripeSubscriptionId", args.stripeSubscriptionId))
      .unique()

    const features = getSubscriptionFeatures(args.tier)
    const now = Date.now()

    const subscriptionData = {
      clerkId: args.clerkId,
      stripeSubscriptionId: args.stripeSubscriptionId,
      stripeCustomerId: args.stripeCustomerId,
      stripePriceId: args.stripePriceId,
      tier: args.tier,
      status: args.status,
      currentPeriodStart: args.currentPeriodStart,
      currentPeriodEnd: args.currentPeriodEnd,
      canceledAt: args.canceledAt,
      cancelAtPeriodEnd: args.cancelAtPeriodEnd,
      trialStart: args.trialStart,
      trialEnd: args.trialEnd,
      billingCycle: args.billingCycle,
      amount: args.amount,
      currency: args.currency,
      features,
      metadata: args.metadata || {
        source: undefined,
        couponId: undefined,
        discountAmount: undefined,
        referralCode: undefined,
      },
      updatedAt: now,
    }

    let subscriptionId: Id<"subscriptions">

    if (existingSubscription) {
      // Update existing subscription
      await ctx.db.patch(existingSubscription._id, subscriptionData)
      subscriptionId = existingSubscription._id
    } else {
      // Create new subscription
      subscriptionId = await ctx.db.insert("subscriptions", {
        ...subscriptionData,
        createdAt: now,
      })
    }

    // Get user profile
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique()

    if (user) {
      // Update user profile with subscription info
      await ctx.runMutation(api.userProfiles.updateSubscription, {
        subscriptionTier: args.tier,
        subscriptionStatus: args.status,
        subscriptionId: args.stripeSubscriptionId,
        customerId: args.stripeCustomerId,
        currentPeriodEnd: args.currentPeriodEnd,
      })
    }

    // Initialize or update usage tracking for the current period
    await ctx.runMutation(api.subscriptions.initializeUsageTracking, {
      clerkId: args.clerkId,
      tier: args.tier,
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: existingSubscription ? "subscription_updated" : "subscription_created",
      resourceType: "subscription",
      resourceId: subscriptionId,
      details: {
        description: `Subscription ${existingSubscription ? "updated" : "created"}: ${args.tier}`,
        metadata: {
          tier: args.tier,
          status: args.status,
          amount: args.amount,
          billingCycle: args.billingCycle,
        },
        success: true,
      },
    })

    return subscriptionId
  },
})

// Cancel subscription
export const cancelSubscription = mutation({
  args: {
    subscriptionId: v.id("subscriptions"),
    cancelAtPeriodEnd: v.boolean(),
    canceledAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const subscription = await ctx.db.get(args.subscriptionId)
    if (!subscription) {
      throw new Error("Subscription not found")
    }

    // Verify ownership
    if (subscription.clerkId !== identity.subject) {
      throw new Error("Access denied")
    }

    await ctx.db.patch(args.subscriptionId, {
      cancelAtPeriodEnd: args.cancelAtPeriodEnd,
      canceledAt: args.canceledAt || Date.now(),
      updatedAt: Date.now(),
    })

    // Log activity
    await ctx.runMutation(api.activityLogs.logActivity, {
      action: "subscription_canceled",
      resourceType: "subscription",
      resourceId: args.subscriptionId,
      details: {
        description: `Subscription canceled (${args.cancelAtPeriodEnd ? "at period end" : "immediately"})`,
        metadata: {
          tier: subscription.tier,
          cancelAtPeriodEnd: args.cancelAtPeriodEnd,
        },
        success: true,
      },
    })

    return args.subscriptionId
  },
})

// Initialize usage tracking for current period
export const initializeUsageTracking = mutation({
  args: {
    clerkId: v.string(),
    tier: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    // Check if usage tracking already exists for this period
    const existingUsage = await ctx.db
      .query("usageTracking")
      .withIndex("by_user_period", (q) => q.eq("clerkId", args.clerkId).eq("period", period))
      .unique()

    if (existingUsage) {
      return existingUsage._id
    }

    // Get user profile
    const user = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique()

    if (!user) {
      throw new Error("User not found")
    }

    const features = getSubscriptionFeatures(args.tier)
    const nextMonth = new Date(year, month, 1) // First day of next month
    
    const usageId = await ctx.db.insert("usageTracking", {
      userId: user._id,
      clerkId: args.clerkId,
      period,
      year,
      month,
      metrics: {
        menusCreated: 0,
        imagesProcessed: 0,
        websitesGenerated: 0,
        apiCalls: 0,
        storageUsedMB: 0,
        bandwidthUsedMB: 0,
      },
      limits: {
        maxMenus: features.maxMenus,
        maxImagesPerMonth: features.maxImagesPerMonth,
        maxWebsites: features.maxWebsites,
        maxApiCalls: features.apiAccess ? 10000 : 0, // 10k API calls for pro/enterprise
        maxStorageMB: features.maxStorageMB || 1000, // Default 1GB
        maxBandwidthMB: features.maxBandwidthMB || 10000, // Default 10GB
      },
      overages: {
        images: 0,
        apiCalls: 0,
        storage: 0,
        bandwidth: 0,
      },
      resetAt: nextMonth.getTime(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })

    return usageId
  },
})

// Get current usage for user
export const getCurrentUsage = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const now = new Date()
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const usage = await ctx.db
      .query("usageTracking")
      .withIndex("by_user_period", (q) => q.eq("clerkId", identity.subject).eq("period", period))
      .unique()

    if (!usage) {
      // Initialize usage tracking if it doesn't exist
      const user = await ctx.db
        .query("userProfiles")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .unique()

      if (user) {
        await ctx.runMutation(api.subscriptions.initializeUsageTracking, {
          clerkId: identity.subject,
          tier: user.subscriptionTier,
        })

        // Retry getting usage
        return await ctx.db
          .query("usageTracking")
          .withIndex("by_user_period", (q) => q.eq("clerkId", identity.subject).eq("period", period))
          .unique()
      }
    }

    return usage
  },
})

// Update usage metrics
export const updateUsageMetrics = mutation({
  args: {
    clerkId: v.string(),
    metrics: v.object({
      menusCreated: v.optional(v.number()),
      imagesProcessed: v.optional(v.number()),
      websitesGenerated: v.optional(v.number()),
      apiCalls: v.optional(v.number()),
      storageUsedMB: v.optional(v.number()),
      bandwidthUsedMB: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const now = new Date()
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const usage = await ctx.db
      .query("usageTracking")
      .withIndex("by_user_period", (q) => q.eq("clerkId", args.clerkId).eq("period", period))
      .unique()

    if (!usage) {
      throw new Error("Usage tracking not found")
    }

    // Calculate new metrics
    const newMetrics = { ...usage.metrics }
    const newOverages = { ...usage.overages }

    Object.entries(args.metrics).forEach(([key, increment]) => {
      if (increment !== undefined) {
        const currentValue = newMetrics[key as keyof typeof newMetrics]
        newMetrics[key as keyof typeof newMetrics] = currentValue + increment

        // Calculate overages
        const limitKey = `max${key.charAt(0).toUpperCase() + key.slice(1)}` as keyof typeof usage.limits
        const limit = usage.limits[limitKey]
        
        if (limit > 0 && newMetrics[key as keyof typeof newMetrics] > limit) {
          const overage = newMetrics[key as keyof typeof newMetrics] - limit
          if (key === "imagesProcessed") newOverages.images = overage
          else if (key === "apiCalls") newOverages.apiCalls = overage
          else if (key === "storageUsedMB") newOverages.storage = overage
          else if (key === "bandwidthUsedMB") newOverages.bandwidth = overage
        }
      }
    })

    await ctx.db.patch(usage._id, {
      metrics: newMetrics,
      overages: newOverages,
      updatedAt: Date.now(),
    })

    return usage._id
  },
})

// Get subscription analytics for user
export const getSubscriptionAnalytics = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const subscription = await ctx.runQuery(api.subscriptions.getCurrentSubscription)
    if (!subscription) {
      throw new Error("No subscription found")
    }

    const currentUsage = await ctx.runQuery(api.subscriptions.getCurrentUsage)
    
    // Get historical usage (last 6 months)
    const now = new Date()
    const periods: string[] = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      periods.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
    }

    const historicalUsage = await Promise.all(
      periods.map(period => 
        ctx.db
          .query("usageTracking")
          .withIndex("by_user_period", (q) => q.eq("clerkId", identity.subject).eq("period", period))
          .unique()
      )
    )

    // Calculate trends
    const trends = {
      menusCreated: calculateTrend(historicalUsage, "menusCreated"),
      imagesProcessed: calculateTrend(historicalUsage, "imagesProcessed"),
      websitesGenerated: calculateTrend(historicalUsage, "websitesGenerated"),
    }

    return {
      subscription,
      currentUsage,
      historicalUsage: historicalUsage.filter(Boolean),
      trends,
      isNearingLimits: currentUsage ? checkNearingLimits(currentUsage) : null,
    }
  },
})

// Get billing history
export const getBillingHistory = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get subscription activities from activity logs
    const billingActivities = await ctx.db
      .query("activityLogs")
      .withIndex("by_user_action", (q) => q.eq("clerkId", identity.subject).eq("action", "subscription_created"))
      .collect()

    const subscriptionUpdates = await ctx.db
      .query("activityLogs")
      .withIndex("by_user_action", (q) => q.eq("clerkId", identity.subject).eq("action", "subscription_updated"))
      .collect()

    const cancellations = await ctx.db
      .query("activityLogs")
      .withIndex("by_user_action", (q) => q.eq("clerkId", identity.subject).eq("action", "subscription_canceled"))
      .collect()

    const allBillingEvents = [...billingActivities, ...subscriptionUpdates, ...cancellations]
      .sort((a, b) => b.timestamp - a.timestamp)

    return allBillingEvents.slice(0, 50) // Last 50 billing events
  },
})

// Check if user can upgrade/downgrade
export const getUpgradeOptions = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const subscription = await ctx.runQuery(api.subscriptions.getCurrentSubscription)
    const currentTier = subscription?.tier || "free"

    const tiers = ["free", "pro", "enterprise"] as const
    const currentIndex = tiers.indexOf(currentTier as any)

    return {
      currentTier,
      canUpgrade: currentIndex < tiers.length - 1,
      canDowngrade: currentIndex > 0,
      availableUpgrades: tiers.slice(currentIndex + 1),
      availableDowngrades: tiers.slice(0, currentIndex),
      features: {
        free: getSubscriptionFeatures("free"),
        pro: getSubscriptionFeatures("pro"),
        enterprise: getSubscriptionFeatures("enterprise"),
      },
    }
  },
})

// Helper function to get subscription features
function getSubscriptionFeatures(tier: "free" | "pro" | "enterprise") {
  const features = {
    free: {
      maxMenus: 3,
      maxImagesPerMonth: 10,
      maxWebsites: 1,
      customDomain: false,
      premiumThemes: false,
      analytics: false,
      apiAccess: false,
      prioritySupport: false,
      maxStorageMB: 100,
      maxBandwidthMB: 1000,
    },
    pro: {
      maxMenus: 50,
      maxImagesPerMonth: 200,
      maxWebsites: 10,
      customDomain: true,
      premiumThemes: true,
      analytics: true,
      apiAccess: true,
      prioritySupport: false,
      maxStorageMB: 5000, // 5GB
      maxBandwidthMB: 50000, // 50GB
    },
    enterprise: {
      maxMenus: -1, // unlimited
      maxImagesPerMonth: -1, // unlimited
      maxWebsites: -1, // unlimited
      customDomain: true,
      premiumThemes: true,
      analytics: true,
      apiAccess: true,
      prioritySupport: true,
      maxStorageMB: -1, // unlimited
      maxBandwidthMB: -1, // unlimited
    },
  }

  return features[tier]
}

// Helper function to calculate usage trends
function calculateTrend(usage: (Doc<"usageTracking"> | null)[], metric: keyof Doc<"usageTracking">["metrics"]) {
  const validUsage = usage.filter(Boolean) as Doc<"usageTracking">[]
  if (validUsage.length < 2) return 0

  const recent = validUsage.slice(-2)
  const [prev, current] = recent.map(u => u.metrics[metric])
  
  if (prev === 0) return current > 0 ? 100 : 0
  return ((current - prev) / prev) * 100
}

// Helper function to check if user is nearing limits
function checkNearingLimits(usage: Doc<"usageTracking">) {
  const warnings: string[] = []
  const threshold = 0.8 // 80% of limit

  Object.entries(usage.metrics).forEach(([metric, value]) => {
    const limitKey = `max${metric.charAt(0).toUpperCase() + metric.slice(1)}` as keyof typeof usage.limits
    const limit = usage.limits[limitKey]
    
    if (limit > 0 && value > limit * threshold) {
      warnings.push(metric)
    }
  })

  return {
    hasWarnings: warnings.length > 0,
    warnings,
    usage: usage.metrics,
    limits: usage.limits,
    percentages: Object.fromEntries(
      Object.entries(usage.metrics).map(([key, value]) => {
        const limitKey = `max${key.charAt(0).toUpperCase() + key.slice(1)}` as keyof typeof usage.limits
        const limit = usage.limits[limitKey]
        return [key, limit > 0 ? (value / limit) * 100 : 0]
      })
    ),
  }
}