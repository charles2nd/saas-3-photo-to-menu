import { v } from "convex/values"
import { query, mutation } from "./_generated/server"
import { Doc, Id } from "./_generated/dataModel"

// Log an activity
export const logActivity = mutation({
  args: {
    action: v.string(),
    resourceType: v.union(
      v.literal("menu"),
      v.literal("image"),
      v.literal("website"),
      v.literal("subscription"),
      v.literal("user"),
      v.literal("theme")
    ),
    resourceId: v.optional(v.string()),
    details: v.object({
      description: v.string(),
      metadata: v.optional(v.any()),
      ipAddress: v.optional(v.string()),
      userAgent: v.optional(v.string()),
      success: v.boolean(),
      errorMessage: v.optional(v.string()),
      duration: v.optional(v.number()),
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

    const activityId = await ctx.db.insert("activityLogs", {
      userId: user._id,
      clerkId: identity.subject,
      action: args.action,
      resourceType: args.resourceType,
      resourceId: args.resourceId,
      details: args.details,
      timestamp: Date.now(),
    })

    return activityId
  },
})

// Get user activity logs
export const getUserActivity = query({
  args: {
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
    action: v.optional(v.string()),
    resourceType: v.optional(v.union(
      v.literal("menu"),
      v.literal("image"),
      v.literal("website"),
      v.literal("subscription"),
      v.literal("user"),
      v.literal("theme")
    )),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get user profile
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first()

    if (!userProfile) {
      throw new Error("User profile not found")
    }

    let query = ctx.db
      .query("activityLogs")
      .withIndex("by_user", (q) => q.eq("userId", userProfile._id))

    // Apply filters
    if (args.action) {
      query = ctx.db
        .query("activityLogs")
        .withIndex("by_user_action", (q) => q.eq("userId", userProfile._id).eq("action", args.action))
    }

    let activities = await query
      .order("desc")
      .take(args.limit || 100)

    // Apply additional filters in memory
    if (args.resourceType) {
      activities = activities.filter(activity => activity.resourceType === args.resourceType)
    }

    if (args.startDate || args.endDate) {
      activities = activities.filter(activity => {
        if (args.startDate && activity.timestamp < args.startDate) return false
        if (args.endDate && activity.timestamp > args.endDate) return false
        return true
      })
    }

    // Apply offset if provided
    if (args.offset) {
      activities = activities.slice(args.offset)
    }

    return activities
  },
})

// Get activity summary for dashboard
export const getActivitySummary = query({
  args: {
    days: v.optional(v.number()), // Default to last 30 days
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const days = args.days || 30
    const startDate = Date.now() - (days * 24 * 60 * 60 * 1000)

    const activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .filter((q) => q.gte(q.field("timestamp"), startDate))
      .collect()

    // Calculate summary statistics
    const summary = {
      totalActivities: activities.length,
      successfulActivities: activities.filter(a => a.details.success).length,
      failedActivities: activities.filter(a => !a.details.success).length,
      actionBreakdown: {} as Record<string, number>,
      resourceBreakdown: {} as Record<string, number>,
      dailyActivity: {} as Record<string, number>,
      recentErrors: [] as Doc<"activityLogs">[],
      mostActiveDay: "",
      averageActivitiesPerDay: 0,
    }

    // Calculate breakdowns
    activities.forEach(activity => {
      // Action breakdown
      summary.actionBreakdown[activity.action] = (summary.actionBreakdown[activity.action] || 0) + 1
      
      // Resource breakdown
      summary.resourceBreakdown[activity.resourceType] = (summary.resourceBreakdown[activity.resourceType] || 0) + 1
      
      // Daily activity
      const date = new Date(activity.timestamp).toISOString().split('T')[0]
      summary.dailyActivity[date] = (summary.dailyActivity[date] || 0) + 1
    })

    // Find most active day
    const dailyEntries = Object.entries(summary.dailyActivity)
    if (dailyEntries.length > 0) {
      summary.mostActiveDay = dailyEntries.reduce((max, current) => 
        current[1] > max[1] ? current : max
      )[0]
    }

    // Calculate average
    summary.averageActivitiesPerDay = dailyEntries.length > 0 
      ? summary.totalActivities / dailyEntries.length 
      : 0

    // Get recent errors
    summary.recentErrors = activities
      .filter(a => !a.details.success)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5)

    return summary
  },
})

// Get activity by resource
export const getResourceActivity = query({
  args: {
    resourceType: v.union(
      v.literal("menu"),
      v.literal("image"),
      v.literal("website"),
      v.literal("subscription"),
      v.literal("user"),
      v.literal("theme")
    ),
    resourceId: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .filter((q) => q.eq(q.field("resourceType"), args.resourceType))
      .order("desc")
      .take(args.limit || 50)

    // Filter by specific resource ID if provided
    if (args.resourceId) {
      activities = activities.filter(activity => activity.resourceId === args.resourceId)
    }

    return activities
  },
})

// Get error logs for debugging
export const getErrorLogs = query({
  args: {
    limit: v.optional(v.number()),
    startDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .filter((q) => q.eq(q.field("details.success"), false))
      .order("desc")
      .take(args.limit || 50)

    // Apply date filter if provided
    if (args.startDate) {
      activities = activities.filter(activity => activity.timestamp >= args.startDate!)
    }

    return activities
  },
})

// Get performance metrics
export const getPerformanceMetrics = query({
  args: {
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const days = args.days || 7
    const startDate = Date.now() - (days * 24 * 60 * 60 * 1000)

    const activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .filter((q) => q.gte(q.field("timestamp"), startDate))
      .collect()

    // Filter activities with duration data
    const activitiesWithDuration = activities.filter(a => a.details.duration !== undefined)

    const metrics = {
      totalActivities: activities.length,
      activitiesWithDuration: activitiesWithDuration.length,
      averageDuration: 0,
      minDuration: 0,
      maxDuration: 0,
      durationPercentiles: {
        p50: 0,
        p90: 0,
        p95: 0,
        p99: 0,
      },
      actionPerformance: {} as Record<string, {
        count: number,
        averageDuration: number,
        minDuration: number,
        maxDuration: number,
      }>,
      slowestActivities: [] as Doc<"activityLogs">[],
    }

    if (activitiesWithDuration.length === 0) {
      return metrics
    }

    // Calculate overall statistics
    const durations = activitiesWithDuration.map(a => a.details.duration!).sort((a, b) => a - b)
    metrics.averageDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length
    metrics.minDuration = durations[0]
    metrics.maxDuration = durations[durations.length - 1]

    // Calculate percentiles
    const getPercentile = (arr: number[], percentile: number) => {
      const index = Math.ceil((percentile / 100) * arr.length) - 1
      return arr[Math.max(0, Math.min(index, arr.length - 1))]
    }

    metrics.durationPercentiles.p50 = getPercentile(durations, 50)
    metrics.durationPercentiles.p90 = getPercentile(durations, 90)
    metrics.durationPercentiles.p95 = getPercentile(durations, 95)
    metrics.durationPercentiles.p99 = getPercentile(durations, 99)

    // Calculate per-action performance
    const actionGroups: Record<string, number[]> = {}
    activitiesWithDuration.forEach(activity => {
      if (!actionGroups[activity.action]) {
        actionGroups[activity.action] = []
      }
      actionGroups[activity.action].push(activity.details.duration!)
    })

    Object.entries(actionGroups).forEach(([action, actionDurations]) => {
      metrics.actionPerformance[action] = {
        count: actionDurations.length,
        averageDuration: actionDurations.reduce((sum, d) => sum + d, 0) / actionDurations.length,
        minDuration: Math.min(...actionDurations),
        maxDuration: Math.max(...actionDurations),
      }
    })

    // Get slowest activities
    metrics.slowestActivities = activitiesWithDuration
      .sort((a, b) => (b.details.duration || 0) - (a.details.duration || 0))
      .slice(0, 10)

    return metrics
  },
})

// Search activity logs
export const searchActivity = query({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
    filters: v.optional(v.object({
      action: v.optional(v.string()),
      resourceType: v.optional(v.string()),
      success: v.optional(v.boolean()),
      startDate: v.optional(v.number()),
      endDate: v.optional(v.number()),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .order("desc")
      .take(args.limit || 100)

    // Apply filters
    if (args.filters) {
      if (args.filters.action) {
        activities = activities.filter(a => a.action === args.filters!.action)
      }
      if (args.filters.resourceType) {
        activities = activities.filter(a => a.resourceType === args.filters!.resourceType)
      }
      if (args.filters.success !== undefined) {
        activities = activities.filter(a => a.details.success === args.filters!.success)
      }
      if (args.filters.startDate) {
        activities = activities.filter(a => a.timestamp >= args.filters!.startDate!)
      }
      if (args.filters.endDate) {
        activities = activities.filter(a => a.timestamp <= args.filters!.endDate!)
      }
    }

    // Apply text search
    const queryLower = args.query.toLowerCase()
    activities = activities.filter(activity =>
      activity.action.toLowerCase().includes(queryLower) ||
      activity.details.description.toLowerCase().includes(queryLower) ||
      (activity.details.errorMessage && activity.details.errorMessage.toLowerCase().includes(queryLower)) ||
      (activity.resourceId && activity.resourceId.toLowerCase().includes(queryLower))
    )

    return activities
  },
})

// Clean up old activity logs (admin function)
export const cleanupOldLogs = mutation({
  args: {
    olderThanDays: v.number(),
    dryRun: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // TODO: Add admin role check
    // const identity = await ctx.auth.getUserIdentity()
    // if (!identity || !isAdmin(identity)) {
    //   throw new Error("Admin access required")
    // }

    const cutoffDate = Date.now() - (args.olderThanDays * 24 * 60 * 60 * 1000)

    const oldLogs = await ctx.db
      .query("activityLogs")
      .withIndex("by_timestamp", (q) => q.lt("timestamp", cutoffDate))
      .collect()

    if (args.dryRun) {
      return {
        wouldDelete: oldLogs.length,
        oldestLog: oldLogs.length > 0 ? Math.min(...oldLogs.map(l => l.timestamp)) : null,
        sampleLogs: oldLogs.slice(0, 5),
      }
    }

    // Delete old logs in batches
    const batchSize = 100
    let deletedCount = 0

    for (let i = 0; i < oldLogs.length; i += batchSize) {
      const batch = oldLogs.slice(i, i + batchSize)
      await Promise.all(batch.map(log => ctx.db.delete(log._id)))
      deletedCount += batch.length
    }

    return {
      deleted: deletedCount,
      cutoffDate,
    }
  },
})

// Export activity data (for compliance/backup)
export const exportActivityData = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    format: v.optional(v.union(v.literal("json"), v.literal("csv"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    let activities = await ctx.db
      .query("activityLogs")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .collect()

    // Apply date filters
    if (args.startDate || args.endDate) {
      activities = activities.filter(activity => {
        if (args.startDate && activity.timestamp < args.startDate) return false
        if (args.endDate && activity.timestamp > args.endDate) return false
        return true
      })
    }

    const format = args.format || "json"

    if (format === "csv") {
      // Convert to CSV format
      const headers = ["timestamp", "action", "resourceType", "resourceId", "success", "description", "duration", "errorMessage"]
      const csvRows = activities.map(activity => [
        new Date(activity.timestamp).toISOString(),
        activity.action,
        activity.resourceType,
        activity.resourceId || "",
        activity.details.success.toString(),
        activity.details.description,
        activity.details.duration?.toString() || "",
        activity.details.errorMessage || "",
      ])

      return {
        format: "csv",
        headers,
        data: csvRows,
        totalRecords: activities.length,
      }
    }

    return {
      format: "json",
      data: activities,
      totalRecords: activities.length,
      exportedAt: Date.now(),
    }
  },
})