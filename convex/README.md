# Convex Database Schema for Photo-to-Menu SaaS

This directory contains the complete Convex database schema and functions for the photo-to-menu SaaS platform.

## Overview

The schema is designed to support a comprehensive SaaS platform that:
- Ingests menu images and extracts text using OCR
- Parses menu data into structured format
- Generates personalized websites from menu data
- Manages user subscriptions and billing
- Tracks usage and analytics
- Provides real-time updates

## Schema Files

### Core Schema
- **`schema.ts`** - Complete database schema definition with all tables, indexes, and relationships

### API Functions
- **`userProfiles.ts`** - User management, preferences, usage tracking
- **`menuImages.ts`** - Image upload, OCR processing, file storage
- **`menus.ts`** - Menu management, parsing from OCR text
- **`menuCategories.ts`** - Category management within menus
- **`menuItems.ts`** - Individual menu item management
- **`websites.ts`** - Website generation and configuration
- **`themes.ts`** - Theme and template management
- **`subscriptions.ts`** - Billing, subscription management, usage limits
- **`activityLogs.ts`** - Audit logging and analytics

## Database Tables

### User Management
- **`userProfiles`** - Extended user data beyond Clerk authentication
- **`subscriptions`** - Subscription and billing information
- **`usageTracking`** - Monthly usage metrics and limits

### Content Management  
- **`menuImages`** - Uploaded images and OCR processing status
- **`menus`** - Menu containers with metadata
- **`menuCategories`** - Menu sections/categories
- **`menuItems`** - Individual menu items with pricing, descriptions

### Website Generation
- **`websites`** - Generated websites with customization
- **`themes`** - Available themes and templates

### System
- **`activityLogs`** - Comprehensive audit trail and analytics

## Key Features

### Real-time Updates
- All mutations trigger real-time updates to subscribed clients
- Live status updates for image processing and website generation
- Real-time usage tracking and limit enforcement

### Scalable Architecture
- Indexes optimized for common query patterns
- Efficient pagination and filtering
- Batch operations for bulk updates

### Security
- User-based access control on all operations
- Ownership verification for all resources
- Subscription tier validation for premium features

### Analytics & Monitoring
- Comprehensive activity logging
- Performance metrics tracking
- Usage analytics for billing
- Error tracking and debugging

## Usage Examples

### Creating a Menu from Image
```typescript
// 1. Upload image and create record
const imageId = await ctx.runMutation(api.menuImages.createImageRecord, {
  originalFileName: "menu.jpg",
  fileSize: 1024000,
  mimeType: "image/jpeg",
  storageId: "storage_id_here"
})

// 2. OCR processing happens automatically via scheduled function

// 3. Create menu from processed text
const menuId = await ctx.runMutation(api.menus.createMenu, {
  name: "My Restaurant Menu",
  restaurantName: "My Restaurant",
  imageId
})

// 4. Parse menu text into structured data
await ctx.runAction(api.menus.parseMenuFromText, {
  menuId,
  extractedText: "APPETIZERS\nSpring Rolls - $8.99\n..."
})
```

### Generating a Website
```typescript
// 1. Create website configuration
const websiteId = await ctx.runMutation(api.websites.createWebsite, {
  menuId,
  name: "My Restaurant Website",
  slug: "my-restaurant",
  themeId,
  businessInfo: {
    name: "My Restaurant",
    description: "Delicious food since 1990"
  }
})

// 2. Customize appearance
await ctx.runMutation(api.websites.updateWebsite, {
  websiteId,
  customization: {
    colors: {
      primary: "#ff6b35",
      secondary: "#2c3e50"
    }
  }
})

// 3. Publish website
await ctx.runMutation(api.websites.updateWebsiteStatus, {
  websiteId,
  status: "published"
})
```

### Managing Subscriptions
```typescript
// Check usage limits
const canCreate = await ctx.runQuery(api.userProfiles.checkUsageLimit, {
  type: "menu"
})

// Get subscription analytics  
const analytics = await ctx.runQuery(api.subscriptions.getSubscriptionAnalytics)

// Update subscription (from webhook)
await ctx.runMutation(api.subscriptions.createOrUpdateSubscription, {
  clerkId: "user_123",
  stripeSubscriptionId: "sub_123",
  tier: "pro",
  status: "active",
  // ... other fields
})
```

## Integration Points

### Clerk Authentication
- All functions verify user identity via `ctx.auth.getUserIdentity()`
- User profiles linked to Clerk user IDs
- Onboarding flow for new users

### Stripe Webhooks
- Subscription events handled in `subscriptions.ts`
- Usage-based billing support
- Automatic limit enforcement

### File Storage
- Images stored in Convex file storage
- Automatic cleanup on deletion
- Metadata tracking for optimization

### External APIs
- OCR service integration (Google Vision, AWS Textract)
- Website generation pipeline
- Email notifications

## Environment Setup

1. Install dependencies:
```bash
npm install convex
```

2. Initialize Convex:
```bash
npx convex dev
```

3. Configure authentication in `auth.config.ts`

4. Set up environment variables for external services

## Monitoring & Maintenance

### Performance Monitoring
- Query execution times logged
- Usage pattern analysis
- Resource utilization tracking

### Data Cleanup
- Automatic old activity log cleanup
- Unused file cleanup
- Data export for compliance

### Error Handling
- Comprehensive error logging
- Retry mechanisms for external API calls
- Graceful degradation for non-critical features
