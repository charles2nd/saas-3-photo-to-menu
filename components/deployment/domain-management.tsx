'use client'

import React, { useState } from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Id } from '../../convex/_generated/dataModel'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { Input } from '../ui/input'
import { Alert } from '../ui/alert'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'
import {
  ExternalLink,
  Plus,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  Shield,
  Globe,
  Copy,
  Trash2,
} from 'lucide-react'

interface DomainManagementProps {
  websiteId: Id<"websites">
}

export default function DomainManagement({ websiteId }: DomainManagementProps) {
  const [showAddDomainDialog, setShowAddDomainDialog] = useState(false)
  const [newDomain, setNewDomain] = useState('')
  const [isAddingDomain, setIsAddingDomain] = useState(false)

  // In a real implementation, you would have queries for custom domains
  // const customDomains = useQuery(api.customDomains.getWebsiteDomains, { websiteId })
  // const addCustomDomain = useMutation(api.customDomains.addDomain)

  // Mock data for demonstration
  const customDomains = [
    {
      id: '1',
      domain: 'myrestaurant.com',
      status: 'active',
      sslStatus: 'active',
      lastChecked: Date.now() - 3600000,
      isPrimary: true,
    },
    {
      id: '2',
      domain: 'www.myrestaurant.com',
      status: 'active',
      sslStatus: 'active',
      lastChecked: Date.now() - 3600000,
      isPrimary: false,
    },
    {
      id: '3',
      domain: 'menu.myrestaurant.com',
      status: 'pending_verification',
      sslStatus: 'pending',
      lastChecked: Date.now() - 300000,
      isPrimary: false,
    },
  ]

  const handleAddDomain = async () => {
    if (!newDomain.trim()) return

    setIsAddingDomain(true)
    try {
      // In a real implementation:
      // await addCustomDomain({ websiteId, domain: newDomain.trim() })
      console.log('Adding domain:', newDomain.trim())
      setNewDomain('')
      setShowAddDomainDialog(false)
    } catch (error) {
      console.error('Failed to add domain:', error)
    } finally {
      setIsAddingDomain(false)
    }
  }

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200'
      case 'pending_verification': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'failed': return 'text-red-600 bg-red-50 border-red-200'
      case 'disabled': return 'text-gray-600 bg-gray-50 border-gray-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />
      case 'pending_verification': return <Clock className="h-4 w-4" />
      case 'failed': return <AlertCircle className="h-4 w-4" />
      default: return <Globe className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Custom Domains</h2>
          <p className="text-sm text-gray-600">
            Manage custom domains for your website
          </p>
        </div>
        
        <Dialog open={showAddDomainDialog} onOpenChange={setShowAddDomainDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Domain
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Domain</DialogTitle>
              <DialogDescription>
                Connect your own domain to this website
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Domain Name</label>
                <Input
                  placeholder="example.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter your domain without https://
                </p>
              </div>
              
              <Alert>
                <Globe className="h-4 w-4" />
                <div>
                  <h4 className="font-medium">DNS Configuration Required</h4>
                  <p className="text-sm mt-1">
                    After adding your domain, you'll need to update your DNS settings
                    to point to our servers.
                  </p>
                </div>
              </Alert>
              
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowAddDomainDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddDomain}
                  disabled={isAddingDomain || !newDomain.trim()}
                >
                  {isAddingDomain ? 'Adding...' : 'Add Domain'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Domains List */}
      <div className="space-y-4">
        {customDomains.map((domain) => (
          <Card key={domain.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-lg">{domain.domain}</h3>
                  {domain.isPrimary && (
                    <Badge variant="default" className="text-xs">
                      Primary
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded border ${getStatusColor(domain.status)}`}>
                    {getStatusIcon(domain.status)}
                    <span className="capitalize">{domain.status.replace('_', ' ')}</span>
                  </div>
                  
                  <div className={`flex items-center gap-1 px-2 py-1 rounded border ${getStatusColor(domain.sslStatus)}`}>
                    <Shield className="h-4 w-4" />
                    <span>SSL {domain.sslStatus === 'active' ? 'Active' : 'Pending'}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  Last checked: {new Date(domain.lastChecked).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`https://${domain.domain}`, '_blank')}
                  disabled={domain.status !== 'active'}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
                
                {!domain.isPrimary && (
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* DNS Configuration Instructions */}
            {domain.status === 'pending_verification' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">DNS Configuration Required</h4>
                <p className="text-sm text-yellow-700 mb-3">
                  Add the following DNS records to your domain provider:
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 bg-white rounded border">
                    <div>
                      <span className="font-mono text-sm">CNAME</span>
                      <span className="mx-2">|</span>
                      <span className="font-mono text-sm">{domain.domain}</span>
                      <span className="mx-2">→</span>
                      <span className="font-mono text-sm">cname.yoursaas.com</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyToClipboard('cname.yoursaas.com')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                
                <p className="text-xs text-yellow-600 mt-2">
                  DNS changes can take up to 48 hours to propagate worldwide.
                </p>
              </div>
            )}

            {/* SSL Certificate Info */}
            {domain.status === 'active' && domain.sslStatus === 'active' && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    SSL Certificate Active
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Your domain is secured with automatic SSL certificate renewal.
                </p>
              </div>
            )}
          </Card>
        ))}

        {/* Empty State */}
        {customDomains.length === 0 && (
          <Card className="p-8 text-center">
            <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              No Custom Domains
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Add a custom domain to make your website accessible at your own URL.
            </p>
            <Button onClick={() => setShowAddDomainDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Domain
            </Button>
          </Card>
        )}
      </div>

      {/* Domain Management Tips */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="font-medium text-blue-900 mb-2">
          Domain Management Tips
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use www.yourdomain.com for better SEO and cookie management</li>
          <li>• SSL certificates are automatically generated and renewed</li>
          <li>• DNS changes can take up to 48 hours to propagate</li>
          <li>• You can set redirects from old domains to your new ones</li>
          <li>• Consider using a CDN for better global performance</li>
        </ul>
      </Card>
    </div>
  )
}