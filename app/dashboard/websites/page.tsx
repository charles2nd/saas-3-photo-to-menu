'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Globe,
  Copy,
  Calendar,
  TrendingUp,
  Settings,
  ExternalLink,
  Share2
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Website {
  id: string
  name: string
  menuName: string
  slug: string
  domain?: string
  status: 'draft' | 'published' | 'unpublished'
  theme: string
  views: number
  lastViewed?: string
  createdAt: string
  updatedAt: string
  publishedAt?: string
  previewImage?: string
}

export default function WebsitesPage() {
  const { user } = useUser()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Mock data - will be replaced with Convex queries
  const websites: Website[] = [
    {
      id: '1',
      name: 'Bella Vista Restaurant',
      menuName: 'Summer Dinner Menu',
      slug: 'bella-vista-restaurant',
      domain: 'bellavista.com',
      status: 'published',
      theme: 'elegant',
      views: 1247,
      lastViewed: '2024-01-25T10:30:00Z',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-24',
      publishedAt: '2024-01-16',
      previewImage: '/api/placeholder/300/200'
    },
    {
      id: '2',
      name: 'Corner Cafe Menu',
      menuName: 'Lunch Specials',
      slug: 'corner-cafe-menu',
      status: 'draft',
      theme: 'modern',
      views: 0,
      createdAt: '2024-01-18',
      updatedAt: '2024-01-22',
      previewImage: '/api/placeholder/300/200'
    },
    {
      id: '3',
      name: 'Sunrise Diner Brunch',
      menuName: 'Weekend Brunch',
      slug: 'sunrise-diner-brunch',
      status: 'published',
      theme: 'classic',
      views: 856,
      lastViewed: '2024-01-24T15:45:00Z',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-23',
      publishedAt: '2024-01-12',
      previewImage: '/api/placeholder/300/200'
    },
    {
      id: '4',
      name: 'Holiday Menu Site',
      menuName: 'Holiday Special Menu',
      slug: 'holiday-menu-site',
      status: 'unpublished',
      theme: 'elegant',
      views: 234,
      lastViewed: '2024-01-02T12:00:00Z',
      createdAt: '2023-12-01',
      updatedAt: '2024-01-02',
      publishedAt: '2023-12-15',
      previewImage: '/api/placeholder/300/200'
    }
  ]

  const filteredWebsites = websites.filter(website => {
    const matchesSearch = website.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         website.menuName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         website.slug.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || website.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800'
      case 'draft':
        return 'bg-yellow-100 text-yellow-800'
      case 'unpublished':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusCounts = () => {
    return {
      all: websites.length,
      published: websites.filter(w => w.status === 'published').length,
      draft: websites.filter(w => w.status === 'draft').length,
      unpublished: websites.filter(w => w.status === 'unpublished').length
    }
  }

  const statusCounts = getStatusCounts()
  const totalViews = websites.reduce((sum, website) => sum + website.views, 0)

  const handleDeleteWebsite = (website: Website) => {
    setSelectedWebsite(website)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    // TODO: Implement actual delete functionality with Convex
    console.log('Deleting website:', selectedWebsite?.id)
    setDeleteDialogOpen(false)
    setSelectedWebsite(null)
  }

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`
    }
    return views.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Websites</h1>
          <p className="text-gray-600 mt-1">Manage your generated restaurant websites</p>
        </div>
        <Link href="/dashboard/websites/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Website
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Websites</p>
                <p className="text-2xl font-bold">{statusCounts.all}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ExternalLink className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Published</p>
                <p className="text-2xl font-bold">{statusCounts.published}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Edit className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium">Drafts</p>
                <p className="text-2xl font-bold">{statusCounts.draft}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Total Views</p>
                <p className="text-2xl font-bold">{formatViews(totalViews)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search websites, menus, or domains..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Tabs value={selectedStatus} onValueChange={setSelectedStatus} className="w-auto">
              <TabsList>
                <TabsTrigger value="all">All ({statusCounts.all})</TabsTrigger>
                <TabsTrigger value="published">Published ({statusCounts.published})</TabsTrigger>
                <TabsTrigger value="draft">Drafts ({statusCounts.draft})</TabsTrigger>
                <TabsTrigger value="unpublished">Unpublished ({statusCounts.unpublished})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Websites Grid/Table View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredWebsites.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="text-center py-12">
                <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No websites found</h3>
                <p className="text-gray-500 mb-4">Create your first website from a menu</p>
                <Link href="/dashboard/websites/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Website
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredWebsites.map((website) => (
            <Card key={website.id} className="group hover:shadow-lg transition-shadow">
              <div className="aspect-video relative overflow-hidden rounded-t-lg bg-gray-100">
                {website.previewImage ? (
                  <Image
                    src={website.previewImage}
                    alt={`Preview of ${website.name}`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Globe className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  <Badge className={getStatusColor(website.status)}>
                    {website.status}
                  </Badge>
                </div>
                
                {/* Quick Actions */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex space-x-1">
                    {website.status === 'published' && (
                      <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* Website Name and Menu */}
                  <div>
                    <h3 className="font-semibold text-gray-900 truncate">{website.name}</h3>
                    <p className="text-sm text-gray-500 truncate">Menu: {website.menuName}</p>
                  </div>
                  
                  {/* Domain/Slug */}
                  <div className="flex items-center space-x-2 text-sm">
                    <Globe className="h-3 w-3 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600 truncate">
                      {website.domain || `${website.slug}.menumaker.app`}
                    </span>
                  </div>
                  
                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-3 w-3 text-gray-400" />
                        <span className="text-gray-600">{formatViews(website.views)} views</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        <span className="text-gray-600">
                          {new Date(website.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </DropdownMenuItem>
                        {website.status === 'published' && (
                          <DropdownMenuItem>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Visit Live Site
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Website
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Settings className="h-4 w-4 mr-2" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDeleteWebsite(website)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  {/* Theme Badge */}
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {website.theme} theme
                    </Badge>
                    {website.lastViewed && (
                      <span className="text-xs text-gray-500">
                        Last viewed {new Date(website.lastViewed).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Website</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedWebsite?.name}"? This action cannot be undone.
              {selectedWebsite?.status === 'published' && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    Warning: This website is currently published and will become inaccessible.
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button 
              variant="destructive" 
              onClick={confirmDelete}
            >
              Delete Website
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}