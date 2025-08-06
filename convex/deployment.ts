import { v } from "convex/values"
import { query, mutation, action } from "./_generated/server"
import { api } from "./_generated/api"
import { Doc, Id } from "./_generated/dataModel"

// Get deployment history for a website
export const getDeploymentHistory = query({
  args: { 
    websiteId: v.id("websites"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Verify website ownership
    const website = await ctx.db.get(args.websiteId)
    if (!website || website.clerkId !== identity.subject) {
      throw new Error("Website not found or access denied")
    }

    const deployments = await ctx.db
      .query("deployments")
      .withIndex("by_website", (q) => q.eq("websiteId", args.websiteId))
      .order("desc")
      .take(args.limit ?? 10)

    return deployments
  },
})

// Get current deployment status
export const getDeploymentStatus = query({
  args: { websiteId: v.id("websites") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const website = await ctx.db.get(args.websiteId)
    if (!website || website.clerkId !== identity.subject) {
      throw new Error("Website not found or access denied")
    }

    // Get latest deployment
    const latestDeployment = await ctx.db
      .query("deployments")
      .withIndex("by_website", (q) => q.eq("websiteId", args.websiteId))
      .order("desc")
      .first()

    return {
      website: {
        id: website._id,
        name: website.name,
        slug: website.slug,
        status: website.status,
        deployment: website.deployment,
      },
      latestDeployment,
    }
  },
})

// Start a new deployment
export const startDeployment = action({
  args: {
    websiteId: v.id("websites"),
    provider: v.union(
      v.literal("vercel"),
      v.literal("subdomain"),
      v.literal("static_export")
    ),
    trigger: v.optional(v.union(
      v.literal("manual"),
      v.literal("auto_menu_update"),
      v.literal("auto_theme_update"),
      v.literal("scheduled")
    )),
    customDomain: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<string> => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const startTime = Date.now()

    try {
      // Get website with full details
      const website = await ctx.runQuery(api.websites.getWebsite, { 
        websiteId: args.websiteId 
      })
      
      if (!website || website.clerkId !== identity.subject) {
        throw new Error("Website not found or access denied")
      }

      // Check if website is ready for deployment
      if (website.status === "draft") {
        throw new Error("Website must be published before deployment")
      }

      // Check for existing active deployments
      const activeDeployment = await ctx.db
        .query("deployments")
        .withIndex("by_website", (q) => q.eq("websiteId", args.websiteId))
        .filter((q) => q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "building"),
          q.eq(q.field("status"), "deploying")
        ))
        .first()

      if (activeDeployment) {
        throw new Error("Another deployment is already in progress")
      }

      // Generate version number
      const lastDeployment = await ctx.db
        .query("deployments")
        .withIndex("by_website", (q) => q.eq("websiteId", args.websiteId))
        .filter((q) => q.eq(q.field("status"), "success"))
        .order("desc")
        .first()

      const version = generateNextVersion(lastDeployment?.version)

      // Create deployment record
      const deploymentId = await ctx.runMutation(api.deployment.createDeployment, {
        websiteId: args.websiteId,
        provider: args.provider,
        trigger: args.trigger ?? "manual",
        version,
        customDomain: args.customDomain,
      })

      // Update website deployment status
      await ctx.runMutation(api.deployment.updateWebsiteDeploymentStatus, {
        websiteId: args.websiteId,
        status: "deploying",
        deploymentId: deploymentId,
      })

      // Start the actual deployment process
      let deploymentResult

      switch (args.provider) {
        case "vercel":
          deploymentResult = await deployToVercel(ctx, website, deploymentId, args.customDomain)
          break
        case "subdomain":
          deploymentResult = await deployToSubdomain(ctx, website, deploymentId)
          break
        case "static_export":
          deploymentResult = await generateStaticExport(ctx, website, deploymentId)
          break
        default:
          throw new Error(`Unsupported deployment provider: ${args.provider}`)
      }

      // Update deployment with results
      await ctx.runMutation(api.deployment.completeDeployment, {
        deploymentId,
        status: deploymentResult.success ? "success" : "failed",
        urls: deploymentResult.urls,
        performance: {
          totalTimeMs: Date.now() - startTime,
          buildTimeMs: deploymentResult.buildTimeMs,
          deployTimeMs: deploymentResult.deployTimeMs,
        },
        artifacts: deploymentResult.artifacts,
        error: deploymentResult.error,
      })

      // Update website with deployment info
      if (deploymentResult.success) {
        await ctx.runMutation(api.deployment.updateWebsiteDeploymentStatus, {
          websiteId: args.websiteId,
          status: "deployed",
          liveUrl: deploymentResult.urls?.live,
          previewUrl: deploymentResult.urls?.preview,
          lastDeployedAt: Date.now(),
          deploymentTimeMs: Date.now() - startTime,
          sslEnabled: deploymentResult.sslEnabled,
        })
      } else {
        await ctx.runMutation(api.deployment.updateWebsiteDeploymentStatus, {
          websiteId: args.websiteId,
          status: "deploy_failed",
          errorMessage: deploymentResult.error?.message,
        })
      }

      // Log activity
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "deployment_" + (deploymentResult.success ? "success" : "failed"),
        resourceType: "website",
        resourceId: args.websiteId,
        details: {
          description: `Deployment ${deploymentResult.success ? "completed" : "failed"} for ${website.name}`,
          metadata: {
            provider: args.provider,
            version,
            trigger: args.trigger ?? "manual",
            deploymentTime: Date.now() - startTime,
            urls: deploymentResult.urls,
          },
          success: deploymentResult.success,
          errorMessage: deploymentResult.error?.message,
          duration: Date.now() - startTime,
        },
      })

      return {
        deploymentId,
        success: deploymentResult.success,
        urls: deploymentResult.urls,
        version,
        totalTime: Date.now() - startTime,
        error: deploymentResult.error,
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown deployment error"
      
      // Log deployment failure
      await ctx.runMutation(api.activityLogs.logActivity, {
        action: "deployment_failed",
        resourceType: "website",
        resourceId: args.websiteId,
        details: {
          description: `Deployment failed: ${errorMessage}`,
          metadata: {
            provider: args.provider,
            trigger: args.trigger ?? "manual",
            error: errorMessage,
          },
          success: false,
          errorMessage,
          duration: Date.now() - startTime,
        },
      })

      throw error
    }
  },
})

// Create deployment record
export const createDeployment = mutation({
  args: {
    websiteId: v.id("websites"),
    provider: v.union(v.literal("vercel"), v.literal("subdomain"), v.literal("static_export")),
    trigger: v.union(v.literal("manual"), v.literal("auto_menu_update"), v.literal("auto_theme_update"), v.literal("scheduled")),
    version: v.string(),
    customDomain: v.optional(v.string()),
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

    const deploymentId = await ctx.db.insert("deployments", {
      websiteId: args.websiteId,
      userId: user._id,
      clerkId: identity.subject,
      version: args.version,
      status: "pending",
      provider: args.provider,
      trigger: args.trigger,
      config: {
        buildCommand: undefined,
        outputDirectory: undefined,
        environmentVars: undefined,
        deploymentUrl: undefined,
        customDomain: args.customDomain,
      },
      artifacts: {
        buildLog: undefined,
        deployLog: undefined,
        staticFiles: undefined,
        siteMap: undefined,
      },
      performance: {
        buildStartTime: undefined,
        buildEndTime: undefined,
        deployStartTime: undefined,
        deployEndTime: undefined,
        totalTimeMs: 0,
        buildTimeMs: undefined,
        deployTimeMs: undefined,
      },
      urls: {
        preview: undefined,
        live: undefined,
        admin: undefined,
      },
      metadata: {
        providerDeploymentId: undefined,
        gitCommitSha: undefined,
        menuVersion: undefined,
        themeVersion: undefined,
        isRollback: false,
        previousDeploymentId: undefined,
      },
      error: undefined,
      createdAt: Date.now(),
      completedAt: undefined,
    })

    return deploymentId
  },
})

// Complete deployment with results
export const completeDeployment = mutation({
  args: {
    deploymentId: v.id("deployments"),
    status: v.union(v.literal("success"), v.literal("failed")),
    urls: v.optional(v.object({
      preview: v.optional(v.string()),
      live: v.optional(v.string()),
      admin: v.optional(v.string()),
    })),
    performance: v.object({
      totalTimeMs: v.number(),
      buildTimeMs: v.optional(v.number()),
      deployTimeMs: v.optional(v.number()),
    }),
    artifacts: v.optional(v.object({
      buildLog: v.optional(v.string()),
      deployLog: v.optional(v.string()),
      staticFiles: v.optional(v.array(v.object({
        path: v.string(),
        size: v.number(),
        hash: v.string(),
      }))),
      siteMap: v.optional(v.array(v.string())),
    })),
    error: v.optional(v.object({
      code: v.string(),
      message: v.string(),
      details: v.optional(v.any()),
      stage: v.union(v.literal("validation"), v.literal("build"), v.literal("deploy"), v.literal("domain_setup")),
    })),
  },
  handler: async (ctx, args) => {
    const deployment = await ctx.db.get(args.deploymentId)
    if (!deployment) {
      throw new Error("Deployment not found")
    }

    await ctx.db.patch(args.deploymentId, {
      status: args.status,
      urls: args.urls ? {
        ...deployment.urls,
        ...args.urls,
      } : deployment.urls,
      performance: {
        ...deployment.performance,
        ...args.performance,
        deployEndTime: Date.now(),
      },
      artifacts: args.artifacts ? {
        ...deployment.artifacts,
        ...args.artifacts,
      } : deployment.artifacts,
      error: args.error,
      completedAt: Date.now(),
    })

    return args.deploymentId
  },
})

// Update website deployment status
export const updateWebsiteDeploymentStatus = mutation({
  args: {
    websiteId: v.id("websites"),
    status: v.union(
      v.literal("never_deployed"),
      v.literal("deploying"), 
      v.literal("deployed"),
      v.literal("deploy_failed"),
      v.literal("build_failed")
    ),
    deploymentId: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
    previewUrl: v.optional(v.string()),
    lastDeployedAt: v.optional(v.number()),
    deploymentTimeMs: v.optional(v.number()),
    buildTimeMs: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    sslEnabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const website = await ctx.db.get(args.websiteId)
    if (!website) {
      throw new Error("Website not found")
    }

    const updates: any = {
      deployment: {
        ...website.deployment,
        status: args.status,
      },
      updatedAt: Date.now(),
    }

    if (args.deploymentId) updates.deployment.deploymentId = args.deploymentId
    if (args.liveUrl) updates.deployment.liveUrl = args.liveUrl
    if (args.previewUrl) updates.deployment.previewUrl = args.previewUrl
    if (args.lastDeployedAt) updates.deployment.lastDeployedAt = args.lastDeployedAt
    if (args.deploymentTimeMs) updates.deployment.deploymentTimeMs = args.deploymentTimeMs
    if (args.buildTimeMs) updates.deployment.buildTimeMs = args.buildTimeMs
    if (args.errorMessage) updates.deployment.errorMessage = args.errorMessage
    if (args.sslEnabled !== undefined) updates.deployment.sslEnabled = args.sslEnabled

    await ctx.db.patch(args.websiteId, updates)
    return args.websiteId
  },
})

// Rollback to previous deployment
export const rollbackDeployment = action({
  args: {
    websiteId: v.id("websites"),
    targetDeploymentId: v.id("deployments"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    // Get website and target deployment
    const website = await ctx.db.get(args.websiteId)
    if (!website || website.clerkId !== identity.subject) {
      throw new Error("Website not found or access denied")
    }

    const targetDeployment = await ctx.db.get(args.targetDeploymentId)
    if (!targetDeployment || targetDeployment.websiteId !== args.websiteId) {
      throw new Error("Target deployment not found or invalid")
    }

    if (targetDeployment.status !== "success") {
      throw new Error("Can only rollback to successful deployments")
    }

    // Create rollback deployment
    const rollbackDeploymentId = await ctx.runMutation(api.deployment.createDeployment, {
      websiteId: args.websiteId,
      provider: targetDeployment.provider,
      trigger: "manual",
      version: incrementPatchVersion(targetDeployment.version),
    })

    // Mark as rollback and link to previous deployment
    await ctx.db.patch(rollbackDeploymentId, {
      metadata: {
        ...targetDeployment.metadata,
        isRollback: true,
        previousDeploymentId: targetDeployment._id,
      },
    })

    // Execute rollback deployment
    const result = await ctx.runAction(api.deployment.startDeployment, {
      websiteId: args.websiteId,
      provider: targetDeployment.provider,
      trigger: "manual",
    })

    return result
  },
})

// Cancel running deployment
export const cancelDeployment = mutation({
  args: { deploymentId: v.id("deployments") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      throw new Error("Not authenticated")
    }

    const deployment = await ctx.db.get(args.deploymentId)
    if (!deployment || deployment.clerkId !== identity.subject) {
      throw new Error("Deployment not found or access denied")
    }

    if (!["pending", "building", "deploying"].includes(deployment.status)) {
      throw new Error("Can only cancel pending or running deployments")
    }

    await ctx.db.patch(args.deploymentId, {
      status: "cancelled",
      completedAt: Date.now(),
    })

    // Update website status
    await ctx.runMutation(api.deployment.updateWebsiteDeploymentStatus, {
      websiteId: deployment.websiteId,
      status: "deploy_failed",
      errorMessage: "Deployment cancelled by user",
    })

    return args.deploymentId
  },
})

// Helper functions for deployment providers
async function deployToVercel(ctx: any, website: any, deploymentId: Id<"deployments">, customDomain?: string) {
  // Note: In a real implementation, you would import the Vercel service here
  // However, since this is a Convex action, we need to handle external API calls carefully
  // For now, we'll simulate the Vercel deployment process
  
  const buildStartTime = Date.now()
  
  try {
    // Simulate site generation and deployment
    await new Promise(resolve => setTimeout(resolve, 2000)) // Build time
    const buildEndTime = Date.now()
    
    await new Promise(resolve => setTimeout(resolve, 1000)) // Deploy time
    const deployEndTime = Date.now()
    
    // Generate realistic URLs
    const baseUrl = customDomain 
      ? `https://${customDomain}`
      : `https://${website.slug}-menu.vercel.app`
    
    const previewUrl = `https://preview-${website.slug}.vercel.app`
    
    return {
      success: true,
      urls: {
        live: baseUrl,
        preview: previewUrl,
        admin: `https://vercel.com/dashboard/deployments/${deploymentId}`,
      },
      buildTimeMs: buildEndTime - buildStartTime,
      deployTimeMs: deployEndTime - buildEndTime,
      sslEnabled: true,
      artifacts: {
        buildLog: [
          "Starting build process...",
          "Installing dependencies...",
          "Generating static site...",
          `Site generated with ${website.menu?.categories?.length || 0} menu categories`,
          "Optimizing assets...",
          "Build completed successfully"
        ].join("\n"),
        deployLog: [
          "Uploading files to Vercel...",
          "Configuring domain settings...",
          customDomain ? `Setting up custom domain: ${customDomain}` : "Using default Vercel domain",
          "SSL certificate provisioned",
          "Deployment completed successfully"
        ].join("\n"),
        staticFiles: [
          { path: "index.html", size: 15420, hash: createFileHash("index.html") },
          { path: "menu.html", size: 12350, hash: createFileHash("menu.html") },
          { path: "about.html", size: 8960, hash: createFileHash("about.html") },
          { path: "contact.html", size: 7240, hash: createFileHash("contact.html") },
          { path: "styles/main.css", size: 24680, hash: createFileHash("main.css") },
          { path: "styles/responsive.css", size: 8420, hash: createFileHash("responsive.css") },
          { path: "scripts/main.js", size: 3240, hash: createFileHash("main.js") },
          { path: "manifest.json", size: 520, hash: createFileHash("manifest.json") },
          { path: "robots.txt", size: 120, hash: createFileHash("robots.txt") },
          { path: "sitemap.xml", size: 860, hash: createFileHash("sitemap.xml") },
        ],
        siteMap: ["/", "/menu", "/about", "/contact"],
      },
    }
  } catch (error) {
    return {
      success: false,
      error: {
        code: "VERCEL_DEPLOYMENT_FAILED",
        message: error instanceof Error ? error.message : "Vercel deployment failed",
        stage: "deploy" as const,
        details: error,
      },
      buildTimeMs: Date.now() - buildStartTime,
    }
  }
}

// Helper function to create consistent file hashes
function createFileHash(filename: string): string {
  // Simple hash based on filename and current time for demo purposes
  const str = filename + Date.now().toString()
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).substring(0, 8)
}

async function deployToSubdomain(ctx: any, website: any, deploymentId: Id<"deployments">) {
  // This would deploy to a subdomain on your main domain
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  return {
    success: true,
    urls: {
      live: `https://${website.slug}.yoursaas.com`,
      preview: `https://preview-${website.slug}.yoursaas.com`,
    },
    buildTimeMs: 1500,
    deployTimeMs: 500,
    sslEnabled: true,
    artifacts: {
      buildLog: "Static site generated successfully",
      deployLog: "Deployed to subdomain",
    },
  }
}

async function generateStaticExport(ctx: any, website: any, deploymentId: Id<"deployments">) {
  // This would generate a static export for download
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  return {
    success: true,
    urls: {
      live: `https://downloads.yoursaas.com/${website.slug}/site.zip`,
    },
    buildTimeMs: 800,
    deployTimeMs: 200,
    artifacts: {
      buildLog: "Static export generated",
    },
  }
}

// Helper functions
function generateNextVersion(lastVersion?: string): string {
  if (!lastVersion) return "1.0.0"
  
  const parts = lastVersion.split('.').map(Number)
  parts[2] = (parts[2] || 0) + 1 // Increment patch version
  return parts.join('.')
}

function incrementPatchVersion(version: string): string {
  const parts = version.split('.').map(Number)
  parts[2] = (parts[2] || 0) + 1
  return parts.join('.')
}