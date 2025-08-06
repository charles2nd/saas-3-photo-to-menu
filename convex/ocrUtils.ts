import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// OCR system health check
export const healthCheck = query({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    
    try {
      // Check environment variables
      const hasOpenAI = !!process.env.OPENAI_API_KEY;
      const hasGoogleCloud = !!process.env.GOOGLE_CLOUD_API_KEY;
      
      // Check recent processing activity
      const recentImages = await ctx.db
        .query("menuImages")
        .order("desc")
        .take(10);
      
      const stats = {
        total: recentImages.length,
        uploaded: 0,
        processing: 0,
        completed: 0,
        failed: 0,
      };
      
      recentImages.forEach(img => {
        stats[img.status]++;
      });
      
      const responseTime = Date.now() - startTime;
      
      return {
        status: "healthy",
        timestamp: Date.now(),
        responseTimeMs: responseTime,
        providers: {
          openai: {
            available: hasOpenAI,
            configured: hasOpenAI
          },
          googleCloud: {
            available: hasGoogleCloud,
            configured: hasGoogleCloud
          }
        },
        recentActivity: stats,
        systemInfo: {
          nodeEnv: process.env.NODE_ENV || "development",
          version: "1.0.0"
        }
      };
    } catch (error) {
      return {
        status: "unhealthy",
        timestamp: Date.now(),
        responseTimeMs: Date.now() - startTime,
        error: error instanceof Error ? error.message : "Unknown error",
        providers: {
          openai: { available: false, configured: false },
          googleCloud: { available: false, configured: false }
        }
      };
    }
  },
});

// Get detailed OCR processing metrics
export const getOCRMetrics = query({
  args: {
    timeRange: v.optional(v.union(
      v.literal("1h"), 
      v.literal("24h"), 
      v.literal("7d"), 
      v.literal("30d")
    )),
  },
  handler: async (ctx, args) => {
    const timeRange = args.timeRange || "24h";
    const now = Date.now();
    
    let startTime: number;
    switch (timeRange) {
      case "1h":
        startTime = now - (60 * 60 * 1000);
        break;
      case "24h":
        startTime = now - (24 * 60 * 60 * 1000);
        break;
      case "7d":
        startTime = now - (7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startTime = now - (30 * 24 * 60 * 60 * 1000);
        break;
    }
    
    const images = await ctx.db
      .query("menuImages")
      .filter(q => q.gte(q.field("createdAt"), startTime))
      .collect();
    
    const metrics = {
      timeRange,
      totalImages: images.length,
      statusBreakdown: {
        uploaded: 0,
        processing: 0,
        completed: 0,
        failed: 0,
      },
      performance: {
        averageProcessingTime: 0,
        medianProcessingTime: 0,
        minProcessingTime: Number.MAX_SAFE_INTEGER,
        maxProcessingTime: 0,
      },
      quality: {
        averageConfidence: 0,
        medianConfidence: 0,
        confidenceDistribution: {
          low: 0,      // < 0.7
          medium: 0,   // 0.7 - 0.85
          high: 0,     // > 0.85
        }
      },
      errors: {
        totalFailed: 0,
        commonErrors: {} as Record<string, number>,
      }
    };
    
    const processingTimes: number[] = [];
    const confidenceScores: number[] = [];
    
    images.forEach(image => {
      metrics.statusBreakdown[image.status]++;
      
      if (image.processingTimeMs) {
        processingTimes.push(image.processingTimeMs);
        metrics.performance.minProcessingTime = Math.min(
          metrics.performance.minProcessingTime, 
          image.processingTimeMs
        );
        metrics.performance.maxProcessingTime = Math.max(
          metrics.performance.maxProcessingTime, 
          image.processingTimeMs
        );
      }
      
      if (image.confidence !== undefined) {
        confidenceScores.push(image.confidence);
        
        if (image.confidence < 0.7) {
          metrics.quality.confidenceDistribution.low++;
        } else if (image.confidence < 0.85) {
          metrics.quality.confidenceDistribution.medium++;
        } else {
          metrics.quality.confidenceDistribution.high++;
        }
      }
      
      if (image.status === "failed" && image.errorMessage) {
        metrics.errors.totalFailed++;
        const errorKey = image.errorMessage.split(':')[0].trim();
        metrics.errors.commonErrors[errorKey] = (metrics.errors.commonErrors[errorKey] || 0) + 1;
      }
    });
    
    // Calculate performance metrics
    if (processingTimes.length > 0) {
      metrics.performance.averageProcessingTime = 
        processingTimes.reduce((a, b) => a + b, 0) / processingTimes.length;
      
      const sortedTimes = processingTimes.sort((a, b) => a - b);
      metrics.performance.medianProcessingTime = 
        sortedTimes[Math.floor(sortedTimes.length / 2)];
    } else {
      metrics.performance.minProcessingTime = 0;
    }
    
    // Calculate quality metrics
    if (confidenceScores.length > 0) {
      metrics.quality.averageConfidence = 
        confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length;
      
      const sortedConfidence = confidenceScores.sort((a, b) => a - b);
      metrics.quality.medianConfidence = 
        sortedConfidence[Math.floor(sortedConfidence.length / 2)];
    }
    
    return metrics;
  },
});

// Clean up old processed images (maintenance function)
export const cleanupOldImages = mutation({
  args: {
    olderThanDays: v.number(),
    status: v.optional(v.union(v.literal("completed"), v.literal("failed"))),
    dryRun: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const cutoffTime = Date.now() - (args.olderThanDays * 24 * 60 * 60 * 1000);
    
    let query = ctx.db
      .query("menuImages")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .filter(q => q.lt(q.field("createdAt"), cutoffTime));
    
    if (args.status) {
      query = ctx.db
        .query("menuImages")
        .withIndex("by_user_and_status", (q) => 
          q.eq("clerkId", identity.subject).eq("status", args.status)
        )
        .filter(q => q.lt(q.field("createdAt"), cutoffTime));
    }
    
    const oldImages = await query.collect();
    
    if (args.dryRun) {
      return {
        wouldDelete: oldImages.length,
        totalSizeBytes: oldImages.reduce((sum, img) => sum + img.fileSize, 0),
        oldestImage: oldImages.length > 0 ? 
          Math.min(...oldImages.map(img => img.createdAt)) : null,
        newestImage: oldImages.length > 0 ? 
          Math.max(...oldImages.map(img => img.createdAt)) : null,
        dryRun: true
      };
    }
    
    let deleted = 0;
    let totalSize = 0;
    
    for (const image of oldImages) {
      try {
        // Delete the file from storage
        await ctx.storage.delete(image.storageId);
        
        // Delete the image record
        await ctx.db.delete(image._id);
        
        deleted++;
        totalSize += image.fileSize;
      } catch (error) {
        console.error(`Failed to delete image ${image._id}:`, error);
      }
    }
    
    return {
      deleted,
      totalSizeBytes: totalSize,
      failed: oldImages.length - deleted,
      dryRun: false
    };
  },
});

// Validate OCR result quality
export const validateOCRResult = query({
  args: {
    imageId: v.id("menuImages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const image = await ctx.db.get(args.imageId);
    if (!image || image.clerkId !== identity.subject) {
      throw new Error("Image not found or access denied");
    }
    
    if (image.status !== "completed") {
      return {
        valid: false,
        reason: `Image status is ${image.status}, not completed`,
        suggestions: []
      };
    }
    
    const validation = {
      valid: true,
      confidence: image.confidence || 0,
      issues: [] as string[],
      suggestions: [] as string[],
      quality: "good" as "excellent" | "good" | "fair" | "poor"
    };
    
    // Check confidence score
    if (!image.confidence || image.confidence < 0.5) {
      validation.issues.push("Very low OCR confidence");
      validation.suggestions.push("Consider reprocessing with different provider");
      validation.quality = "poor";
    } else if (image.confidence < 0.7) {
      validation.issues.push("Low OCR confidence");
      validation.suggestions.push("Manual review recommended");
      validation.quality = "fair";
    } else if (image.confidence > 0.95) {
      validation.quality = "excellent";
    }
    
    // Check extracted text length
    if (!image.extractedText || image.extractedText.length < 50) {
      validation.issues.push("Very little text extracted");
      validation.suggestions.push("Check image quality and format");
    }
    
    // Check processing time (flag unusually long times)
    if (image.processingTimeMs && image.processingTimeMs > 30000) {
      validation.issues.push("Long processing time");
      validation.suggestions.push("Consider image optimization");
    }
    
    // Check for common error patterns in extracted text
    if (image.extractedText) {
      const text = image.extractedText.toLowerCase();
      
      if (text.includes("error") || text.includes("failed")) {
        validation.issues.push("Error text detected in OCR result");
      }
      
      if (!/\$|€|£|\d+\.\d+/.test(text)) {
        validation.issues.push("No prices detected");
        validation.suggestions.push("Verify menu contains pricing information");
      }
      
      if (text.length < 100) {
        validation.issues.push("Limited text content extracted");
      }
    }
    
    validation.valid = validation.issues.length === 0;
    
    return validation;
  },
});

// Get processing timeline for debugging
export const getProcessingTimeline = query({
  args: {
    imageId: v.id("menuImages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    
    const image = await ctx.db.get(args.imageId);
    if (!image || image.clerkId !== identity.subject) {
      throw new Error("Image not found or access denied");
    }
    
    // Get activity logs for this image
    const logs = await ctx.db
      .query("activityLogs")
      .withIndex("by_user", (q) => q.eq("userId", image.userId))
      .filter(q => q.eq(q.field("resourceId"), args.imageId))
      .order("desc")
      .collect();
    
    const timeline = logs.map(log => ({
      timestamp: log.timestamp,
      action: log.action,
      description: log.details.description,
      success: log.details.success,
      duration: log.details.duration,
      metadata: log.details.metadata,
      error: log.details.errorMessage
    }));
    
    return {
      imageId: args.imageId,
      fileName: image.originalFileName,
      currentStatus: image.status,
      totalProcessingTime: image.processingTimeMs,
      confidence: image.confidence,
      timeline
    };
  },
});