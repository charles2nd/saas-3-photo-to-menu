import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  // User profiles extending Clerk authentication
  userProfiles: defineTable({
    clerkId: v.string(), // Clerk user ID
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    subscriptionTier: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    subscriptionStatus: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due"), v.literal("trialing")),
    subscriptionId: v.optional(v.string()), // Stripe subscription ID
    customerId: v.optional(v.string()), // Stripe customer ID
    currentPeriodEnd: v.optional(v.number()), // Unix timestamp
    onboardingCompleted: v.boolean(),
    preferences: v.object({
      theme: v.union(v.literal("light"), v.literal("dark")),
      defaultLanguage: v.string(),
      notifications: v.object({
        email: v.boolean(),
        inApp: v.boolean(),
      }),
    }),
    usage: v.object({
      menusCreated: v.number(),
      imagesProcessed: v.number(),
      websitesGenerated: v.number(),
      currentMonthUsage: v.object({
        menusCreated: v.number(),
        imagesProcessed: v.number(),
        resetDate: v.number(), // Unix timestamp for monthly reset
      }),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_subscription", ["subscriptionTier", "subscriptionStatus"]),

  // Menu images and their processing status
  menuImages: defineTable({
    userId: v.id("userProfiles"),
    clerkId: v.string(), // For quick filtering
    originalFileName: v.string(),
    fileSize: v.number(),
    mimeType: v.string(),
    storageId: v.id("_storage"), // Convex file storage ID
    status: v.union(
      v.literal("uploaded"), 
      v.literal("processing"), 
      v.literal("completed"), 
      v.literal("failed")
    ),
    processingLog: v.optional(v.string()),
    extractedText: v.optional(v.string()), // Raw OCR output
    confidence: v.optional(v.number()), // OCR confidence score (0-1)
    processingTimeMs: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    metadata: v.object({
      width: v.optional(v.number()),
      height: v.optional(v.number()),
      format: v.optional(v.string()),
      colorProfile: v.optional(v.string()),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_status", ["status"])
    .index("by_user_and_status", ["userId", "status"]),

  // Parsed menu data structures
  menus: defineTable({
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    imageId: v.optional(v.id("menuImages")), // Source image if created from image
    name: v.string(),
    description: v.optional(v.string()),
    restaurantName: v.optional(v.string()),
    cuisine: v.optional(v.string()),
    priceRange: v.optional(v.union(v.literal("$"), v.literal("$$"), v.literal("$$$"), v.literal("$$$$"))),
    language: v.string(),
    currency: v.string(),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("archived")),
    tags: v.array(v.string()),
    metadata: v.object({
      averagePrice: v.optional(v.number()),
      totalItems: v.number(),
      totalCategories: v.number(),
      lastParsed: v.optional(v.number()),
      parsingMethod: v.optional(v.union(v.literal("ocr"), v.literal("manual"), v.literal("import"))),
    }),
    settings: v.object({
      showPrices: v.boolean(),
      showDescriptions: v.boolean(),
      showCategories: v.boolean(),
      showImages: v.boolean(),
      allowCustomizations: v.boolean(),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_status", ["status"])
    .index("by_user_and_status", ["userId", "status"])
    .index("by_image", ["imageId"]),

  // Menu categories
  menuCategories: defineTable({
    menuId: v.id("menus"),
    userId: v.id("userProfiles"), // For quick access control
    name: v.string(),
    description: v.optional(v.string()),
    displayOrder: v.number(),
    isActive: v.boolean(),
    imageUrl: v.optional(v.string()),
    metadata: v.object({
      itemCount: v.number(),
      averagePrice: v.optional(v.number()),
      priceRange: v.optional(v.object({
        min: v.number(),
        max: v.number(),
      })),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_menu", ["menuId"])
    .index("by_menu_order", ["menuId", "displayOrder"])
    .index("by_user", ["userId"]),

  // Menu items
  menuItems: defineTable({
    menuId: v.id("menus"),
    categoryId: v.optional(v.id("menuCategories")),
    userId: v.id("userProfiles"),
    name: v.string(),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    originalPrice: v.optional(v.string()), // Raw price text from OCR
    currency: v.string(),
    displayOrder: v.number(),
    isActive: v.boolean(),
    isSpecial: v.boolean(), // Featured/special item
    allergens: v.array(v.string()),
    dietaryInfo: v.array(v.union(
      v.literal("vegetarian"),
      v.literal("vegan"),
      v.literal("gluten-free"),
      v.literal("dairy-free"),
      v.literal("nut-free"),
      v.literal("halal"),
      v.literal("kosher")
    )),
    imageUrl: v.optional(v.string()),
    availability: v.object({
      isAvailable: v.boolean(),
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
        start: v.string(), // "09:00"
        end: v.string(),   // "22:00"
      })),
    }),
    nutritionalInfo: v.optional(v.object({
      calories: v.optional(v.number()),
      protein: v.optional(v.number()),
      carbs: v.optional(v.number()),
      fat: v.optional(v.number()),
      fiber: v.optional(v.number()),
      sodium: v.optional(v.number()),
    })),
    variations: v.array(v.object({
      name: v.string(),
      priceModifier: v.number(), // +/- amount
      description: v.optional(v.string()),
    })),
    metadata: v.object({
      confidence: v.optional(v.number()), // OCR parsing confidence
      originalText: v.optional(v.string()), // Original text from OCR
      manuallyEdited: v.boolean(),
      timesOrdered: v.optional(v.number()), // If analytics are tracked
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_menu", ["menuId"])
    .index("by_category", ["categoryId"])
    .index("by_menu_order", ["menuId", "displayOrder"])
    .index("by_user", ["userId"])
    .index("by_active", ["isActive"])
    .index("by_special", ["isSpecial"]),

  // Website configurations
  websites: defineTable({
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    menuId: v.id("menus"),
    name: v.string(),
    slug: v.string(), // URL slug (must be unique)
    domain: v.optional(v.string()), // Custom domain
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("unpublished")),
    themeId: v.id("themes"),
    customization: v.object({
      logo: v.optional(v.string()), // URL or storage ID
      favicon: v.optional(v.string()),
      colors: v.object({
        primary: v.string(),
        secondary: v.string(),
        accent: v.string(),
        background: v.string(),
        text: v.string(),
      }),
      fonts: v.object({
        heading: v.string(),
        body: v.string(),
      }),
      layout: v.object({
        headerStyle: v.union(v.literal("minimal"), v.literal("centered"), v.literal("split")),
        menuLayout: v.union(v.literal("grid"), v.literal("list"), v.literal("cards")),
        showSearch: v.boolean(),
        showFilters: v.boolean(),
        showCart: v.boolean(),
      }),
    }),
    seo: v.object({
      title: v.string(),
      description: v.string(),
      keywords: v.array(v.string()),
      ogImage: v.optional(v.string()),
    }),
    businessInfo: v.object({
      name: v.string(),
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
    }),
    analytics: v.object({
      googleAnalyticsId: v.optional(v.string()),
      facebookPixelId: v.optional(v.string()),
      enableTracking: v.boolean(),
    }),
    deployment: v.object({
      status: v.union(
        v.literal("never_deployed"),
        v.literal("deploying"),
        v.literal("deployed"),
        v.literal("deploy_failed"),
        v.literal("build_failed")
      ),
      provider: v.optional(v.union(
        v.literal("vercel"),
        v.literal("subdomain"),
        v.literal("static_export")
      )),
      deploymentId: v.optional(v.string()), // Provider-specific deployment ID
      liveUrl: v.optional(v.string()), // Live website URL
      previewUrl: v.optional(v.string()), // Preview URL
      lastDeployedAt: v.optional(v.number()),
      deploymentTimeMs: v.optional(v.number()),
      buildTimeMs: v.optional(v.number()),
      errorMessage: v.optional(v.string()),
      sslEnabled: v.optional(v.boolean()),
      customDomainStatus: v.optional(v.union(
        v.literal("pending"),
        v.literal("active"),
        v.literal("failed"),
        v.literal("disabled")
      )),
      autoRedeploy: v.boolean(), // Redeploy on menu changes
    }),
    performance: v.object({
      views: v.number(),
      uniqueVisitors: v.number(),
      lastViewed: v.optional(v.number()),
      generationTimeMs: v.optional(v.number()),
      siteSize: v.optional(v.object({
        htmlSizeKB: v.number(),
        cssSizeKB: v.number(),
        jsSizeKB: v.number(),
        imagesSizeKB: v.number(),
        totalSizeKB: v.number(),
      })),
      lighthouse: v.optional(v.object({
        performance: v.number(),
        accessibility: v.number(),
        bestPractices: v.number(),
        seo: v.number(),
        lastScanned: v.number(),
      })),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
    publishedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_menu", ["menuId"])
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_domain", ["domain"])
    .index("by_deployment_status", ["deployment.status"]),

  // Website themes and templates
  themes: defineTable({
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
    isActive: v.boolean(),
    isPremium: v.boolean(), // Requires pro subscription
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
      usageCount: v.number(),
      rating: v.optional(v.number()),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_premium", ["isPremium"])
    .index("by_active", ["isActive"])
    .index("by_usage", ["metadata.usageCount"]),

  // Subscription and billing information
  subscriptions: defineTable({
    userId: v.id("userProfiles"),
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
    amount: v.number(), // In cents
    currency: v.string(),
    features: v.object({
      maxMenus: v.number(),
      maxImagesPerMonth: v.number(),
      maxWebsites: v.number(),
      customDomain: v.boolean(),
      premiumThemes: v.boolean(),
      analytics: v.boolean(),
      apiAccess: v.boolean(),
      prioritySupport: v.boolean(),
    }),
    metadata: v.object({
      source: v.optional(v.string()), // How they subscribed
      couponId: v.optional(v.string()),
      discountAmount: v.optional(v.number()),
      referralCode: v.optional(v.string()),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_stripe_subscription", ["stripeSubscriptionId"])
    .index("by_stripe_customer", ["stripeCustomerId"])
    .index("by_tier", ["tier"])
    .index("by_status", ["status"]),

  // Usage tracking for billing and limits
  usageTracking: defineTable({
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    period: v.string(), // "2024-01" for monthly tracking
    year: v.number(),
    month: v.number(),
    metrics: v.object({
      menusCreated: v.number(),
      imagesProcessed: v.number(),
      websitesGenerated: v.number(),
      apiCalls: v.number(),
      storageUsedMB: v.number(),
      bandwidthUsedMB: v.number(),
    }),
    limits: v.object({
      maxMenus: v.number(),
      maxImagesPerMonth: v.number(),
      maxWebsites: v.number(),
      maxApiCalls: v.number(),
      maxStorageMB: v.number(),
      maxBandwidthMB: v.number(),
    }),
    overages: v.object({
      images: v.number(),
      apiCalls: v.number(),
      storage: v.number(),
      bandwidth: v.number(),
    }),
    resetAt: v.number(), // Next reset timestamp
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_period", ["period"])
    .index("by_user_period", ["userId", "period"]),

  // Website deployments tracking
  deployments: defineTable({
    websiteId: v.id("websites"),
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    version: v.string(), // Semantic version (1.0.0, 1.0.1, etc.)
    status: v.union(
      v.literal("pending"),
      v.literal("building"),
      v.literal("deploying"),
      v.literal("success"),
      v.literal("failed"),
      v.literal("cancelled")
    ),
    provider: v.union(
      v.literal("vercel"),
      v.literal("subdomain"),
      v.literal("static_export")
    ),
    trigger: v.union(
      v.literal("manual"),
      v.literal("auto_menu_update"),
      v.literal("auto_theme_update"),
      v.literal("scheduled")
    ),
    config: v.object({
      buildCommand: v.optional(v.string()),
      outputDirectory: v.optional(v.string()),
      environmentVars: v.optional(v.any()),
      deploymentUrl: v.optional(v.string()),
      customDomain: v.optional(v.string()),
    }),
    artifacts: v.object({
      buildLog: v.optional(v.string()),
      deployLog: v.optional(v.string()),
      staticFiles: v.optional(v.array(v.object({
        path: v.string(),
        size: v.number(),
        hash: v.string(),
      }))),
      siteMap: v.optional(v.array(v.string())),
    }),
    performance: v.object({
      buildStartTime: v.optional(v.number()),
      buildEndTime: v.optional(v.number()),
      deployStartTime: v.optional(v.number()),
      deployEndTime: v.optional(v.number()),
      totalTimeMs: v.number(),
      buildTimeMs: v.optional(v.number()),
      deployTimeMs: v.optional(v.number()),
    }),
    urls: v.object({
      preview: v.optional(v.string()),
      live: v.optional(v.string()),
      admin: v.optional(v.string()), // Provider dashboard URL
    }),
    metadata: v.object({
      providerDeploymentId: v.optional(v.string()),
      gitCommitSha: v.optional(v.string()),
      menuVersion: v.optional(v.string()),
      themeVersion: v.optional(v.string()),
      isRollback: v.boolean(),
      previousDeploymentId: v.optional(v.id("deployments")),
    }),
    error: v.optional(v.object({
      code: v.string(),
      message: v.string(),
      details: v.optional(v.any()),
      stage: v.union(
        v.literal("validation"),
        v.literal("build"),
        v.literal("deploy"),
        v.literal("domain_setup")
      ),
    })),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_website", ["websiteId"])
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_provider", ["provider"])
    .index("by_website_version", ["websiteId", "version"])
    .index("by_created_at", ["createdAt"]),

  // Custom domains management
  customDomains: defineTable({
    websiteId: v.id("websites"),
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    domain: v.string(), // example.com
    subdomain: v.optional(v.string()), // www, app, menu
    fullDomain: v.string(), // www.example.com or example.com
    status: v.union(
      v.literal("pending_verification"),
      v.literal("verified"),
      v.literal("active"),
      v.literal("failed"),
      v.literal("expired"),
      v.literal("disabled")
    ),
    provider: v.union(
      v.literal("vercel"),
      v.literal("cloudflare"),
      v.literal("route53")
    ),
    verification: v.object({
      method: v.union(v.literal("dns"), v.literal("file")),
      token: v.string(),
      record: v.optional(v.object({
        type: v.string(), // CNAME, A, TXT
        name: v.string(),
        value: v.string(),
      })),
      verifiedAt: v.optional(v.number()),
    }),
    ssl: v.object({
      enabled: v.boolean(),
      provider: v.optional(v.union(v.literal("letsencrypt"), v.literal("cloudflare"))),
      status: v.optional(v.union(
        v.literal("pending"),
        v.literal("active"),
        v.literal("failed"),
        v.literal("expired")
      )),
      issuedAt: v.optional(v.number()),
      expiresAt: v.optional(v.number()),
    }),
    redirects: v.array(v.object({
      from: v.string(),
      to: v.string(),
      type: v.union(v.literal("301"), v.literal("302")),
      enabled: v.boolean(),
    })),
    metadata: v.object({
      nameservers: v.optional(v.array(v.string())),
      registrar: v.optional(v.string()),
      lastChecked: v.optional(v.number()),
      errorCount: v.number(),
      lastError: v.optional(v.string()),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
    activatedAt: v.optional(v.number()),
  })
    .index("by_website", ["websiteId"])
    .index("by_user", ["userId"])
    .index("by_domain", ["domain"])
    .index("by_full_domain", ["fullDomain"])
    .index("by_status", ["status"]),

  // Activity logs for audit and analytics
  activityLogs: defineTable({
    userId: v.id("userProfiles"),
    clerkId: v.string(),
    action: v.string(), // "menu_created", "image_uploaded", "website_published", etc.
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
      metadata: v.optional(v.any()), // Flexible metadata object
      ipAddress: v.optional(v.string()),
      userAgent: v.optional(v.string()),
      success: v.boolean(),
      errorMessage: v.optional(v.string()),
      duration: v.optional(v.number()), // Processing time in ms
    }),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_action", ["action"])
    .index("by_resource", ["resourceType"])
    .index("by_user_action", ["userId", "action"])
    .index("by_timestamp", ["timestamp"]),
})