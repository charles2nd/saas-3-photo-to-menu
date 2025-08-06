'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton, useUser } from '@clerk/nextjs'
import { 
  LayoutDashboard, 
  Menu, 
  Globe, 
  Image, 
  User, 
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Upload
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import ErrorBoundary from '@/components/dashboard/error-boundary'

const sidebarItems = [
  {
    title: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    description: 'Dashboard overview and stats'
  },
  {
    title: 'Menus',
    href: '/dashboard/menus',
    icon: Menu,
    description: 'Manage your menus'
  },
  {
    title: 'Websites',
    href: '/dashboard/websites',
    icon: Globe,
    description: 'View and manage websites'
  },
  {
    title: 'Images',
    href: '/dashboard/images',
    icon: Image,
    description: 'Uploaded images and processing'
  },
  {
    title: 'Upload',
    href: '/dashboard/upload',
    icon: Upload,
    description: 'Upload new menu images'
  }
]

const accountItems = [
  {
    title: 'Account',
    href: '/dashboard/account',
    icon: User,
    description: 'Profile and subscription'
  },
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
    description: 'App preferences'
  }
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const pathname = usePathname()
  const { user } = useUser()

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === href
    }
    return pathname.startsWith(href)
  }

  return (
    <ErrorBoundary>
      <div className="flex h-screen bg-gray-50">
        {/* Mobile Sidebar Overlay */}
        {!sidebarCollapsed && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarCollapsed(true)}
          />
        )}

        {/* Sidebar */}
        <div className={cn(
          "flex flex-col bg-white border-r transition-all duration-300 z-30",
          "fixed lg:relative inset-y-0 left-0",
          sidebarCollapsed ? "w-16 -translate-x-full lg:translate-x-0" : "w-64"
        )}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Menu className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900">MenuMaker</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn("p-2", sidebarCollapsed && "w-full justify-center")}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* User Profile */}
        <div className="p-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user?.imageUrl} alt={user?.fullName || ''} />
              <AvatarFallback>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.fullName || user?.emailAddresses[0]?.emailAddress}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.emailAddresses[0]?.emailAddress}
                </p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                  active 
                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700" 
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                  sidebarCollapsed && "justify-center"
                )}>
                  <Icon className={cn("h-5 w-5", !sidebarCollapsed && "mr-3")} />
                  {!sidebarCollapsed && (
                    <span>{item.title}</span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        <Separator />

        {/* Account Items */}
        <nav className="px-4 py-4 space-y-1">
          {accountItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                  active 
                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700" 
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                  sidebarCollapsed && "justify-center"
                )}>
                  <Icon className={cn("h-5 w-5", !sidebarCollapsed && "mr-3")} />
                  {!sidebarCollapsed && (
                    <span>{item.title}</span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* User Button */}
        <div className="p-4 border-t">
          <div className={cn(
            "flex items-center",
            sidebarCollapsed ? "justify-center" : "justify-between"
          )}>
            {!sidebarCollapsed && (
              <span className="text-xs text-gray-500">Signed in as {user?.firstName}</span>
            )}
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "h-8 w-8"
                }
              }}
            />
          </div>
        </div>
      </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
          {/* Top Bar */}
          <header className="bg-white border-b px-4 lg:px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="lg:hidden"
              >
                <PanelLeftOpen className="h-5 w-5" />
              </Button>

              <div className="flex-1 lg:flex-none">
              <h1 className="text-2xl font-semibold text-gray-900">
                {pathname === '/dashboard' && 'Dashboard Overview'}
                {pathname === '/dashboard/menus' && 'Menus'}
                {pathname === '/dashboard/websites' && 'Websites'}
                {pathname === '/dashboard/images' && 'Images'}
                {pathname === '/dashboard/upload' && 'Upload'}
                {pathname === '/dashboard/account' && 'Account'}
                {pathname === '/dashboard/settings' && 'Settings'}
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                {pathname === '/dashboard' && 'Welcome back! Here\'s what\'s happening with your menus.'}
                {pathname === '/dashboard/menus' && 'Create and manage your restaurant menus.'}
                {pathname === '/dashboard/websites' && 'View and manage your generated websites.'}
                {pathname === '/dashboard/images' && 'Track your uploaded images and processing status.'}
                {pathname === '/dashboard/upload' && 'Upload new menu images to get started.'}
                {pathname === '/dashboard/account' && 'Manage your profile and subscription.'}
                {pathname === '/dashboard/settings' && 'Configure your app preferences.'}
              </p>
            </div>
          </div>
        </header>

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}