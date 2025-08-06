'use client'

import { useUser } from '@clerk/nextjs'
import { useQuery } from 'convex/react'
import Link from 'next/link'
import { 
  Plus, 
  Upload, 
  Eye, 
  TrendingUp, 
  Menu, 
  Globe, 
  Image as ImageIcon,
  Clock,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react'
import { api } from '@/convex/_generated/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface DashboardStats {
  totalMenus: number
  totalWebsites: number
  totalImages: number
  processingImages: number
  monthlyUploads: number
}

export default function DashboardPage() {
  const { user } = useUser()
  
  // Mock data for now - will be replaced with actual Convex queries
  const stats: DashboardStats = {
    totalMenus: 12,
    totalWebsites: 8,
    totalImages: 45,
    processingImages: 2,
    monthlyUploads: 23
  }

  const recentActivity = [
    {
      id: '1',
      type: 'menu_created',
      title: 'New menu "Summer Specials" created',
      timestamp: '2 hours ago',
      status: 'completed'
    },
    {
      id: '2',
      type: 'image_uploaded',
      title: 'Menu image "italian-menu.jpg" uploaded',
      timestamp: '4 hours ago',
      status: 'processing'
    },
    {
      id: '3',
      type: 'website_published',
      title: 'Website "Bella Vista Restaurant" published',
      timestamp: '1 day ago',
      status: 'completed'
    },
    {
      id: '4',
      type: 'menu_updated',
      title: 'Menu "Lunch Menu" updated',
      timestamp: '2 days ago',
      status: 'completed'
    }
  ]

  const quickActions = [
    {
      title: 'Upload Menu Image',
      description: 'Upload a new menu image to extract items',
      icon: Upload,
      href: '/dashboard/upload',
      color: 'bg-blue-500'
    },
    {
      title: 'Create Menu',
      description: 'Create a new menu manually',
      icon: Plus,
      href: '/dashboard/menus/new',
      color: 'bg-green-500'
    },
    {
      title: 'View Websites',
      description: 'Check your published websites',
      icon: Eye,
      href: '/dashboard/websites',
      color: 'bg-purple-500'
    }
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'menu_created':
      case 'menu_updated':
        return Menu
      case 'image_uploaded':
        return ImageIcon
      case 'website_published':
        return Globe
      default:
        return Activity
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600'
      case 'processing':
        return 'text-yellow-600'
      case 'failed':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return CheckCircle
      case 'processing':
        return Clock
      case 'failed':
        return XCircle
      default:
        return Activity
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Welcome back, {user?.firstName || 'there'}!
        </h2>
        <p className="text-blue-100">
          Here's what's happening with your menus and websites today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Menus</CardTitle>
            <Menu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMenus}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Live Websites</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalWebsites}</div>
            <p className="text-xs text-muted-foreground">
              +1 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Images Processed</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalImages}</div>
            <p className="text-xs text-muted-foreground">
              {stats.processingImages > 0 ? `${stats.processingImages} processing` : 'All processed'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Uploads</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.monthlyUploads}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Get started with these common tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link key={action.title} href={action.href}>
                  <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${action.color}`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{action.title}</h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest updates across your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = getActivityIcon(activity.type)
                const StatusIcon = getStatusIcon(activity.status)
                const statusColor = getStatusColor(activity.status)
                
                return (
                  <div key={activity.id} className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Icon className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500">{activity.timestamp}</p>
                    </div>
                    <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Usage This Month */}
        <Card>
          <CardHeader>
            <CardTitle>Usage This Month</CardTitle>
            <CardDescription>
              Track your plan limits and usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Menu Images</span>
                  <span>23 / 50</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: '46%' }}
                  ></div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Websites Published</span>
                  <span>8 / 10</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: '80%' }}
                  ></div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>API Calls</span>
                  <span>1,247 / 5,000</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full" 
                    style={{ width: '25%' }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Plan</span>
                  <Badge variant="secondary">Pro</Badge>
                </div>
                <Link href="/dashboard/account">
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    View Plan Details
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}