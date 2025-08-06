# Restaurant Website Deployment System

A comprehensive deployment and hosting system for generated restaurant websites with support for multiple providers, custom domains, and automated SSL.

## Overview

The deployment system provides three deployment options:
1. **Vercel**: Professional hosting with global CDN and automatic SSL
2. **Subdomain**: Deploy to yoursaas.com subdomains for easy management  
3. **Static Export**: Generate downloadable static files for self-hosting

## Architecture

### Core Components

```
├── convex/
│   ├── deployment.ts        # Deployment actions and status tracking
│   ├── schema.ts           # Database schema with deployment fields
│   └── websites.ts         # Website management with deployment status
├── lib/
│   ├── site-generator.ts   # Static HTML/CSS/JS generation
│   └── vercel-deployment.ts # Vercel API integration
├── app/api/deploy/         # REST API endpoints
│   ├── route.ts           # Main deployment endpoint
│   ├── history/route.ts   # Deployment history
│   ├── rollback/route.ts  # Rollback functionality
│   ├── cancel/route.ts    # Cancel deployments
│   └── preview/route.ts   # Preview generation
└── components/deployment/  # UI components
    ├── deployment-dashboard.tsx
    └── domain-management.tsx
```

## Database Schema

### Websites Table Extensions
- **deployment**: Deployment status, URLs, timing metrics
- **performance**: Site size metrics, Lighthouse scores
- **deployment.autoRedeploy**: Automatic redeployment on menu changes

### New Tables
- **deployments**: Full deployment history and artifacts
- **customDomains**: Custom domain management and SSL status

## Deployment Process

### 1. Static Site Generation
```typescript
// Generate complete static website
const site = await generateStaticSite({
  website,
  baseUrl: 'https://example.com',
  enableAnalytics: true,
  minify: true,
  generateSitemap: true
})
```

Generated files include:
- **HTML**: index.html, menu.html, about.html, contact.html
- **CSS**: Responsive styles with custom theming
- **JavaScript**: Search, mobile menu, lazy loading
- **PWA**: Service worker, manifest.json
- **SEO**: Sitemap.xml, robots.txt, meta tags

### 2. Provider-Specific Deployment

#### Vercel Deployment
- Uploads static files via Vercel API
- Configures custom domains automatically
- Sets up SSL certificates
- Provides deployment logs and analytics

#### Subdomain Deployment  
- Deploys to `{slug}.yoursaas.com`
- Built-in SSL and CDN
- Faster deployment process
- Integrated analytics

#### Static Export
- Generates downloadable ZIP file
- Complete self-hosting package
- All assets included and optimized

### 3. Real-time Status Updates
- Live deployment progress via Convex
- Build logs and error reporting
- Performance metrics collection
- Automatic rollback on failure

## API Endpoints

### POST /api/deploy
Deploy a website with specified provider and options.
```json
{
  "websiteId": "website_id",
  "provider": "vercel|subdomain|static_export", 
  "customDomain": "example.com",
  "trigger": "manual|auto_menu_update"
}
```

### GET /api/deploy?websiteId=xxx
Get current deployment status and live URLs.

### GET /api/deploy/history?websiteId=xxx&limit=10
Get deployment history with rollback options.

### POST /api/deploy/rollback
Rollback to a previous successful deployment.

### POST /api/deploy/preview
Generate preview version for testing.

## Custom Domain Management

### Supported Providers
- **Vercel**: Automatic DNS configuration and SSL
- **Cloudflare**: Advanced caching and security
- **Route53**: AWS-based domain management

### Domain Verification Process
1. User adds domain to website
2. System provides DNS instructions (CNAME records)
3. Automatic verification checks every 5 minutes
4. SSL certificate provisioning on verification
5. Live domain activation with redirects

### SSL Management
- Automatic Let's Encrypt certificates
- Auto-renewal before expiration
- Mixed content detection and fixes
- HSTS headers for security

## Performance Features

### Build Optimization
- CSS and JavaScript minification
- Image optimization and lazy loading
- Critical CSS inlining
- Service worker for offline access

### Site Metrics Tracking
- Total file sizes by type (HTML, CSS, JS, images)
- Lighthouse performance scores
- Core Web Vitals monitoring
- Load time analytics

### CDN and Caching
- Global edge distribution
- Browser caching headers
- Static asset optimization
- Gzip compression

## Monitoring and Analytics

### Deployment Analytics
- Build and deploy time tracking
- Success/failure rates by provider
- Error categorization and reporting
- Performance trend analysis

### Site Performance
- Page load speeds
- User engagement metrics  
- Mobile vs desktop performance
- Geographic performance data

## Security Features

### Deployment Security
- API token encryption
- Rate limiting (10 deployments/hour)
- Webhook signature validation
- Secure environment variables

### Site Security
- Automatic HTTPS redirects
- Security headers (CSP, HSTS, etc.)
- XSS protection
- Content type validation

## Error Handling

### Deployment Failures
- Automatic retry for transient failures
- Detailed error logs with stage information
- Rollback to last known good deployment
- User notification system

### Error Categories
- **Validation**: Invalid website data
- **Build**: Static site generation failures  
- **Deploy**: Provider API errors
- **Domain**: DNS or SSL configuration issues

## Configuration

### Environment Variables
See `.env.example` for complete configuration options.

Key variables:
- `VERCEL_API_TOKEN`: Vercel deployment access
- `DOMAIN_PROVIDER`: Custom domain management provider
- `ENABLE_AUTO_SSL`: Automatic SSL certificate provisioning
- `DEPLOYMENT_RATE_LIMIT`: Rate limiting settings

### Feature Flags
- `ENABLE_VERCEL_DEPLOYMENT`: Enable/disable Vercel option
- `ENABLE_CUSTOM_DOMAINS`: Custom domain functionality
- `ENABLE_ANALYTICS_INTEGRATION`: Performance monitoring

## Usage Examples

### Basic Deployment
```typescript
import { api } from 'convex/_generated/api'

// Start deployment
await convex.action(api.deployment.startDeployment, {
  websiteId: 'website_123',
  provider: 'subdomain',
  trigger: 'manual'
})
```

### Custom Domain Setup
```typescript
// Add custom domain
await convex.mutation(api.customDomains.addDomain, {
  websiteId: 'website_123', 
  domain: 'myrestaurant.com'
})
```

### Rollback Deployment
```typescript
// Rollback to previous version
await convex.action(api.deployment.rollbackDeployment, {
  websiteId: 'website_123',
  targetDeploymentId: 'deployment_456'  
})
```

## Monitoring Dashboard

The deployment dashboard provides:
- Real-time deployment status
- Live site URLs and preview links
- Performance metrics and site size
- Deployment history with rollback options
- Custom domain management
- SSL certificate status
- Error logs and debugging info

## Best Practices

### For Developers
- Test deployments in preview mode first
- Monitor build logs for optimization opportunities
- Use semantic versioning for deployments
- Set up automated rollback triggers

### For Users  
- Verify DNS settings before adding custom domains
- Keep domain registrar credentials updated
- Monitor site performance regularly
- Use auto-redeploy for menu updates

## Troubleshooting

### Common Issues
- **DNS Propagation**: Allow up to 48 hours for global DNS updates
- **SSL Errors**: Ensure domain ownership verification is complete
- **Build Failures**: Check menu data integrity and image accessibility
- **Rate Limits**: Deployments are limited to 10 per hour per user

### Support
- Check deployment logs in the dashboard
- Verify environment variable configuration
- Review Convex function logs for backend errors
- Contact support for provider-specific issues

## Roadmap

### Planned Features
- **Multi-region deployments**: Deploy to multiple regions for better performance
- **A/B testing**: Deploy multiple versions for testing
- **Backup and restore**: Full website backup functionality
- **Advanced analytics**: Enhanced performance monitoring
- **Team deployments**: Multi-user deployment workflows
- **CI/CD integration**: GitHub Actions and webhook triggers

### Performance Improvements
- Edge-side includes for dynamic content
- Image CDN integration  
- Progressive web app features
- Advanced caching strategies

---

This deployment system provides enterprise-grade website hosting with the simplicity needed for restaurant owners while maintaining the flexibility required for developers and agencies.