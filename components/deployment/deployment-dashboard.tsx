'use client'

import React, { useState, useEffect } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Doc, Id } from '../../convex/_generated/dataModel'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { Progress } from '../ui/progress'
import { Alert } from '../ui/alert'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'
import {
  Globe,
  ExternalLink,
  Play,
  Square,
  RotateCcw,
  Eye,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap,
  Settings,
  History,
} from 'lucide-react'

interface DeploymentDashboardProps {
  websiteId: Id<"websites">
}

export default function DeploymentDashboard({ websiteId }: DeploymentDashboardProps) {
  const [isDeploying, setIsDeploying] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<'vercel' | 'subdomain' | 'static_export'>('subdomain')
  const [customDomain, setCustomDomain] = useState('')
  const [showDeployDialog, setShowDeployDialog] = useState(false)
  const [showHistoryDialog, setShowHistoryDialog] = useState(false)

  // Queries
  const deploymentStatus = useQuery(api.deployment.getDeploymentStatus, { websiteId })
  const deploymentHistory = useQuery(api.deployment.getDeploymentHistory, { 
    websiteId, 
    limit: 10 
  })

  // Mutations
  const startDeployment = useMutation(api.deployment.startDeployment)
  const cancelDeployment = useMutation(api.deployment.cancelDeployment)

  // Auto-refresh deployment status when deploying
  useEffect(() => {
    if (deploymentStatus?.website?.deployment.status === 'deploying') {
      const interval = setInterval(() => {
        // The query will automatically refetch due to Convex's real-time updates
      }, 2000)
      
      return () => clearInterval(interval)
    }
  }, [deploymentStatus?.website?.deployment.status])

  const handleDeploy = async () => {
    if (!websiteId) return

    setIsDeploying(true)
    try {
      await startDeployment({
        websiteId,
        provider: selectedProvider,
        trigger: 'manual',
        customDomain: customDomain || undefined,
      })
      setShowDeployDialog(false)
    } catch (error) {
      console.error('Deployment failed:', error)
    } finally {
      setIsDeploying(false)
    }
  }

  const handleCancel = async () => {
    if (!deploymentStatus?.latestDeployment?._id) return

    try {
      await cancelDeployment({
        deploymentId: deploymentStatus.latestDeployment._id,
      })
    } catch (error) {
      console.error('Failed to cancel deployment:', error)
    }
  }

  const handlePreview = async () => {
    try {
      const response = await fetch(`/api/deploy/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteId }),
      })
      
      const data = await response.json()
      if (data.success && data.preview.url) {
        window.open(data.preview.url, '_blank')
      }
    } catch (error) {
      console.error('Preview generation failed:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': return 'bg-green-500'
      case 'deploying': return 'bg-blue-500'
      case 'deploy_failed': return 'bg-red-500'
      case 'build_failed': return 'bg-red-500'
      case 'never_deployed': return 'bg-gray-400'
      default: return 'bg-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'deployed': return 'Live'
      case 'deploying': return 'Deploying...'
      case 'deploy_failed': return 'Failed'
      case 'build_failed': return 'Build Failed'
      case 'never_deployed': return 'Not Deployed'
      default: return status
    }
  }

  const isActiveDeployment = ['deploying', 'building'].includes(
    deploymentStatus?.website?.deployment.status || ''
  )

  if (!deploymentStatus) {
    return <div>Loading deployment status...</div>
  }

  const { website, latestDeployment } = deploymentStatus

  return (
    <div className="space-y-6">
      {/* Current Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(website.deployment.status)}`} />
            <h2 className="text-xl font-semibold">Deployment Status</h2>
            <Badge variant="outline">
              {getStatusText(website.deployment.status)}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreview}
              disabled={isActiveDeployment}
            >
              <Eye className="h-4 w-4 mr-1" />
              Preview
            </Button>
            
            <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <History className="h-4 w-4 mr-1" />
                  History
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Deployment History</DialogTitle>
                  <DialogDescription>
                    Recent deployments for {website.name}
                  </DialogDescription>
                </DialogHeader>
                <DeploymentHistory deployments={deploymentHistory || []} />
              </DialogContent>
            </Dialog>

            {isActiveDeployment ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleCancel}
              >
                <Square className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            ) : (
              <Dialog open={showDeployDialog} onOpenChange={setShowDeployDialog}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Play className="h-4 w-4 mr-1" />
                    Deploy
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Deploy Website</DialogTitle>
                    <DialogDescription>
                      Choose your deployment options
                    </DialogDescription>
                  </DialogHeader>
                  <DeploymentOptions
                    selectedProvider={selectedProvider}
                    onProviderChange={setSelectedProvider}
                    customDomain={customDomain}
                    onCustomDomainChange={setCustomDomain}
                    onDeploy={handleDeploy}
                    isDeploying={isDeploying}
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Deployment Progress */}
        {isActiveDeployment && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Deployment in progress...</span>
              <span className="text-sm text-gray-500">
                {latestDeployment?.performance?.totalTimeMs 
                  ? `${Math.round(latestDeployment.performance.totalTimeMs / 1000)}s` 
                  : 'Starting...'}
              </span>
            </div>
            <Progress value={isActiveDeployment ? 60 : 100} className="h-2" />
          </div>
        )}

        {/* Live URLs */}
        {website.deployment.liveUrl && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-green-600" />
                <span className="font-medium">Live Site</span>
              </div>
              <a
                href={website.deployment.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
              >
                <span className="text-sm">{website.deployment.liveUrl.replace('https://', '')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {website.deployment.previewUrl && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">Preview</span>
                </div>
                <a
                  href={website.deployment.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                >
                  <span className="text-sm">Preview</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}

        {/* Error Display */}
        {website.deployment.errorMessage && (
          <Alert className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <div>
              <h4 className="font-medium">Deployment Error</h4>
              <p className="text-sm mt-1">{website.deployment.errorMessage}</p>
            </div>
          </Alert>
        )}

        {/* Deployment Stats */}
        {website.deployment.lastDeployedAt && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {website.deployment.deploymentTimeMs 
                  ? `${Math.round(website.deployment.deploymentTimeMs / 1000)}s`
                  : '-'}
              </div>
              <div className="text-xs text-gray-500">Deploy Time</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {website.deployment.sslEnabled ? 'SSL' : 'No SSL'}
              </div>
              <div className="text-xs text-gray-500">Security</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {website.deployment.provider || '-'}
              </div>
              <div className="text-xs text-gray-500">Provider</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {website.deployment.lastDeployedAt 
                  ? new Date(website.deployment.lastDeployedAt).toLocaleDateString()
                  : '-'}
              </div>
              <div className="text-xs text-gray-500">Last Deploy</div>
            </div>
          </div>
        )}
      </Card>

      {/* Performance Metrics */}
      {website.performance?.siteSize && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Site Performance</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold">{website.performance.siteSize.totalSizeKB}KB</div>
              <div className="text-xs text-gray-500">Total Size</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{website.performance.siteSize.htmlSizeKB}KB</div>
              <div className="text-xs text-gray-500">HTML</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{website.performance.siteSize.cssSizeKB}KB</div>
              <div className="text-xs text-gray-500">CSS</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{website.performance.siteSize.jsSizeKB}KB</div>
              <div className="text-xs text-gray-500">JavaScript</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">{website.performance.siteSize.imagesSizeKB}KB</div>
              <div className="text-xs text-gray-500">Images</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

interface DeploymentOptionsProps {
  selectedProvider: 'vercel' | 'subdomain' | 'static_export'
  onProviderChange: (provider: 'vercel' | 'subdomain' | 'static_export') => void
  customDomain: string
  onCustomDomainChange: (domain: string) => void
  onDeploy: () => void
  isDeploying: boolean
}

function DeploymentOptions({
  selectedProvider,
  onProviderChange,
  customDomain,
  onCustomDomainChange,
  onDeploy,
  isDeploying,
}: DeploymentOptionsProps) {
  const providerInfo = {
    vercel: {
      name: 'Vercel',
      description: 'Deploy to Vercel with automatic SSL and global CDN',
      features: ['Global CDN', 'Automatic SSL', 'Custom domains', 'Analytics'],
      isPremium: false,
    },
    subdomain: {
      name: 'Subdomain',
      description: 'Deploy to a subdomain on yoursaas.com',
      features: ['Fast deployment', 'SSL included', 'Built-in analytics'],
      isPremium: false,
    },
    static_export: {
      name: 'Static Export',
      description: 'Generate static files for self-hosting',
      features: ['Full control', 'Self-hosted', 'Downloadable ZIP'],
      isPremium: true,
    },
  }

  return (
    <div className="space-y-4">
      {/* Provider Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Deployment Provider</label>
        {Object.entries(providerInfo).map(([key, info]) => (
          <div
            key={key}
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              selectedProvider === key
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => onProviderChange(key as any)}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    selectedProvider === key ? 'bg-blue-500' : 'bg-gray-300'
                  }`} />
                  <span className="font-medium">{info.name}</span>
                  {info.isPremium && (
                    <Badge variant="secondary" className="text-xs">Pro</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">{info.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {info.features.map((feature) => (
                    <Badge key={feature} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Domain */}
      {(selectedProvider === 'vercel' || selectedProvider === 'subdomain') && (
        <div className="space-y-2">
          <label htmlFor="customDomain" className="text-sm font-medium">
            Custom Domain (Optional)
          </label>
          <input
            id="customDomain"
            type="text"
            placeholder="example.com"
            value={customDomain}
            onChange={(e) => onCustomDomainChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500">
            Make sure your domain's DNS is configured to point to the deployment provider
          </p>
        </div>
      )}

      {/* Deploy Button */}
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button
          onClick={onDeploy}
          disabled={isDeploying}
          className="min-w-24"
        >
          {isDeploying ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Deploying...
            </>
          ) : (
            <>
              <Zap className="h-4 w-4 mr-2" />
              Deploy Now
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

interface DeploymentHistoryProps {
  deployments: Doc<"deployments">[]
}

function DeploymentHistory({ deployments }: DeploymentHistoryProps) {
  const handleRollback = async (deploymentId: Id<"deployments">) => {
    // Implementation would go here
    console.log('Rollback to deployment:', deploymentId)
  }

  if (!deployments.length) {
    return (
      <div className="text-center py-8 text-gray-500">
        No deployments found
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {deployments.map((deployment) => (
        <div
          key={deployment._id}
          className="flex items-center justify-between p-4 border rounded-lg"
        >
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(deployment.status)}`} />
            <div>
              <div className="font-medium">v{deployment.version}</div>
              <div className="text-sm text-gray-500">
                {new Date(deployment.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {deployment.provider}
            </Badge>
            
            {deployment.status === 'success' && deployment.urls?.live && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(deployment.urls!.live, '_blank')}
              >
                <ExternalLink className="h-3 w-3" />
              </Button>
            )}
            
            {deployment.status === 'success' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRollback(deployment._id)}
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Rollback
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function getStatusColor(status: string) {
  switch (status) {
    case 'success': return 'bg-green-500'
    case 'deploying': 
    case 'building': 
    case 'pending': return 'bg-blue-500'
    case 'failed': 
    case 'cancelled': return 'bg-red-500'
    default: return 'bg-gray-400'
  }
}