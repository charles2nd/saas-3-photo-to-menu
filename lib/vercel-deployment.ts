import { generateStaticSite, calculateSiteMetrics } from './site-generator'

export interface VercelDeploymentConfig {
  name: string
  files: Record<string, { file: string }>
  builds: Array<{
    src: string
    use: string
  }>
  routes?: Array<{
    src: string
    dest?: string
    status?: number
    headers?: Record<string, string>
  }>
  env?: Record<string, string>
  regions?: string[]
  functions?: Record<string, any>
  projectSettings?: {
    framework: string
    buildCommand?: string
    outputDirectory?: string
    installCommand?: string
  }
}

export interface VercelDeploymentResult {
  success: boolean
  deployment?: {
    id: string
    url: string
    readyState: string
    aliasAssigned?: boolean
    alias?: string[]
  }
  error?: {
    code: string
    message: string
    details?: any
  }
  buildTimeMs?: number
  deployTimeMs?: number
}

export class VercelDeploymentService {
  private apiToken: string
  private teamId?: string
  private baseUrl = 'https://api.vercel.com'

  constructor(apiToken: string, teamId?: string) {
    this.apiToken = apiToken
    this.teamId = teamId
  }

  async deployWebsite(
    website: any,
    customDomain?: string,
    isPreview = false
  ): Promise<VercelDeploymentResult> {
    const buildStartTime = Date.now()

    try {
      // Generate static site
      console.log('Generating static site...')
      const generatedSite = await generateStaticSite({
        website,
        baseUrl: customDomain 
          ? `https://${customDomain}` 
          : `https://${website.slug}-menu.vercel.app`,
        enableAnalytics: !isPreview && website.analytics.enableTracking,
        minify: !isPreview,
        generateSitemap: !isPreview,
      })

      const buildEndTime = Date.now()
      const buildTimeMs = buildEndTime - buildStartTime

      console.log('Site generated, preparing Vercel deployment...')

      // Prepare Vercel deployment config
      const deploymentConfig = this.createDeploymentConfig(
        website,
        generatedSite,
        isPreview,
        customDomain
      )

      const deployStartTime = Date.now()

      // Create deployment
      const deployment = await this.createDeployment(deploymentConfig)

      if (!deployment.success) {
        return deployment
      }

      // Wait for deployment to be ready
      const readyDeployment = await this.waitForDeployment(
        deployment.deployment!.id
      )

      const deployEndTime = Date.now()
      const deployTimeMs = deployEndTime - deployStartTime

      // Set up custom domain if provided
      if (customDomain && !isPreview) {
        await this.setupCustomDomain(
          deployment.deployment!.id,
          customDomain
        )
      }

      console.log('Deployment completed successfully')

      return {
        success: true,
        deployment: readyDeployment,
        buildTimeMs,
        deployTimeMs,
      }

    } catch (error) {
      console.error('Vercel deployment error:', error)
      
      return {
        success: false,
        error: {
          code: 'DEPLOYMENT_FAILED',
          message: error instanceof Error ? error.message : 'Unknown deployment error',
          details: error,
        },
        buildTimeMs: Date.now() - buildStartTime,
      }
    }
  }

  private createDeploymentConfig(
    website: any,
    generatedSite: any,
    isPreview: boolean,
    customDomain?: string
  ): VercelDeploymentConfig {
    // Convert generated files to Vercel format
    const files: Record<string, { file: string }> = {}
    
    Object.entries(generatedSite.files).forEach(([path, fileData]: [string, any]) => {
      // Convert file content to base64
      const base64Content = Buffer.from(fileData.content).toString('base64')
      files[path] = { file: base64Content }
    })

    const projectName = isPreview 
      ? `preview-${website.slug}-${Date.now()}`
      : `${website.slug}-menu`

    const config: VercelDeploymentConfig = {
      name: projectName,
      files,
      builds: [
        {
          src: "**",
          use: "@vercel/static"
        }
      ],
      routes: [
        // SPA fallback for client-side routing (if needed)
        {
          src: "/(.*)",
          dest: "/$1",
          status: 200
        },
        // Security headers
        {
          src: "/(.*)",
          headers: {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "X-XSS-Protection": "1; mode=block",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          }
        }
      ],
      projectSettings: {
        framework: "vanilla",
        outputDirectory: ".",
      }
    }

    // Add custom domain routing if provided
    if (customDomain && !isPreview) {
      config.routes?.unshift({
        src: `^https?://${customDomain.replace('.', '\\.')}(.*)`,
        dest: "/$1",
        status: 200
      })
    }

    // Add environment variables for analytics
    if (website.analytics.enableTracking && !isPreview) {
      config.env = {}
      
      if (website.analytics.googleAnalyticsId) {
        config.env.GOOGLE_ANALYTICS_ID = website.analytics.googleAnalyticsId
      }
      
      if (website.analytics.facebookPixelId) {
        config.env.FACEBOOK_PIXEL_ID = website.analytics.facebookPixelId
      }
    }

    return config
  }

  private async createDeployment(config: VercelDeploymentConfig): Promise<VercelDeploymentResult> {
    try {
      const response = await fetch(`${this.baseUrl}/v13/deployments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
          ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
        },
        body: JSON.stringify(config),
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: {
            code: data.error?.code || 'API_ERROR',
            message: data.error?.message || 'Failed to create deployment',
            details: data,
          }
        }
      }

      return {
        success: true,
        deployment: {
          id: data.id,
          url: data.url,
          readyState: data.readyState || 'QUEUED',
        }
      }

    } catch (error) {
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Network request failed',
          details: error,
        }
      }
    }
  }

  private async waitForDeployment(deploymentId: string, maxWaitTime = 300000): Promise<any> {
    const startTime = Date.now()
    
    while (Date.now() - startTime < maxWaitTime) {
      try {
        const response = await fetch(`${this.baseUrl}/v13/deployments/${deploymentId}`, {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
          },
        })

        if (!response.ok) {
          throw new Error(`Failed to check deployment status: ${response.statusText}`)
        }

        const deployment = await response.json()
        
        if (deployment.readyState === 'READY') {
          return deployment
        }
        
        if (deployment.readyState === 'ERROR') {
          throw new Error('Deployment failed with error state')
        }

        // Wait 5 seconds before checking again
        await new Promise(resolve => setTimeout(resolve, 5000))

      } catch (error) {
        console.error('Error checking deployment status:', error)
        throw error
      }
    }

    throw new Error('Deployment timeout - took longer than expected')
  }

  private async setupCustomDomain(deploymentId: string, domain: string): Promise<void> {
    try {
      // First, check if domain exists
      const existingDomain = await this.getDomainInfo(domain)
      
      if (!existingDomain) {
        // Add domain to project
        await this.addDomain(domain)
      }

      // Assign domain to deployment
      await this.assignDomainToDeployment(deploymentId, domain)

    } catch (error) {
      console.error('Custom domain setup error:', error)
      // Don't fail the deployment if domain setup fails
      // This allows the site to still deploy to the default vercel.app domain
    }
  }

  private async getDomainInfo(domain: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/v9/domains/${domain}`, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
        },
      })

      if (response.status === 404) {
        return null
      }

      if (!response.ok) {
        throw new Error(`Failed to get domain info: ${response.statusText}`)
      }

      return await response.json()

    } catch (error) {
      console.error('Error getting domain info:', error)
      return null
    }
  }

  private async addDomain(domain: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/v10/domains`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
      },
      body: JSON.stringify({ name: domain }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to add domain: ${error.message || response.statusText}`)
    }
  }

  private async assignDomainToDeployment(deploymentId: string, domain: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/v2/domains/${domain}/records`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
      },
      body: JSON.stringify({
        type: 'CNAME',
        name: domain,
        value: `cname.vercel-dns.com`,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to assign domain: ${error.message || response.statusText}`)
    }
  }

  async deleteDeployment(deploymentId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v13/deployments/${deploymentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
        },
      })

      return response.ok

    } catch (error) {
      console.error('Error deleting deployment:', error)
      return false
    }
  }

  async listDeployments(projectName?: string): Promise<any[]> {
    try {
      const url = new URL(`${this.baseUrl}/v6/deployments`)
      if (projectName) {
        url.searchParams.set('projectName', projectName)
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to list deployments: ${response.statusText}`)
      }

      const data = await response.json()
      return data.deployments || []

    } catch (error) {
      console.error('Error listing deployments:', error)
      return []
    }
  }

  async getDeploymentLogs(deploymentId: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/v2/deployments/${deploymentId}/events`, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          ...(this.teamId && { 'X-Vercel-Team-Id': this.teamId }),
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to get deployment logs: ${response.statusText}`)
      }

      const events = await response.json()
      return events.map((event: any) => 
        `[${new Date(event.createdAt).toISOString()}] ${event.type}: ${event.payload?.text || JSON.stringify(event.payload)}`
      )

    } catch (error) {
      console.error('Error getting deployment logs:', error)
      return [`Error fetching logs: ${error instanceof Error ? error.message : 'Unknown error'}`]
    }
  }
}

// Environment-specific factory function
export function createVercelService(): VercelDeploymentService {
  const apiToken = process.env.VERCEL_API_TOKEN
  const teamId = process.env.VERCEL_TEAM_ID

  if (!apiToken) {
    throw new Error('VERCEL_API_TOKEN environment variable is required')
  }

  return new VercelDeploymentService(apiToken, teamId)
}

// Helper function to validate Vercel configuration
export function validateVercelConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!process.env.VERCEL_API_TOKEN) {
    errors.push('VERCEL_API_TOKEN is required for Vercel deployments')
  }

  // Optional but recommended
  if (!process.env.VERCEL_TEAM_ID) {
    console.warn('VERCEL_TEAM_ID not set - deployments will use personal account')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}