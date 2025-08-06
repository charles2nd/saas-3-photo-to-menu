'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Globe,
  Copy,
  Calendar,
  ChefHat,
  DollarSign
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
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Menu {
  id: string
  name: string
  restaurantName: string
  cuisine: string
  status: 'draft' | 'published' | 'archived'
  totalItems: number
  averagePrice: number
  currency: string
  createdAt: string
  updatedAt: string
  hasWebsite: boolean
}

export default function MenusPage() {
  const { user } = useUser()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Mock data - will be replaced with Convex queries
  const menus: Menu[] = [
    {
      id: '1',
      name: 'Summer Dinner Menu',
      restaurantName: 'Bella Vista',
      cuisine: 'Italian',
      status: 'published',
      totalItems: 24,
      averagePrice: 18.50,
      currency: 'USD',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20',
      hasWebsite: true
    },
    {
      id: '2',
      name: 'Lunch Specials',
      restaurantName: 'Corner Cafe',
      cuisine: 'American',
      status: 'draft',
      totalItems: 12,
      averagePrice: 12.00,
      currency: 'USD',
      createdAt: '2024-01-18',
      updatedAt: '2024-01-18',
      hasWebsite: false
    },
    {
      id: '3',
      name: 'Weekend Brunch',
      restaurantName: 'Sunrise Diner',
      cuisine: 'American',
      status: 'published',
      totalItems: 18,
      averagePrice: 14.75,
      currency: 'USD',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-22',
      hasWebsite: true
    },
    {
      id: '4',
      name: 'Holiday Special Menu',
      restaurantName: 'Bella Vista',
      cuisine: 'Italian',
      status: 'archived',
      totalItems: 15,
      averagePrice: 22.00,
      currency: 'USD',
      createdAt: '2023-12-01',
      updatedAt: '2024-01-02',
      hasWebsite: false
    }
  ]

  const filteredMenus = menus.filter(menu => {
    const matchesSearch = menu.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         menu.restaurantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         menu.cuisine.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || menu.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800'
      case 'draft':
        return 'bg-yellow-100 text-yellow-800'
      case 'archived':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusCounts = () => {
    return {
      all: menus.length,
      published: menus.filter(m => m.status === 'published').length,
      draft: menus.filter(m => m.status === 'draft').length,
      archived: menus.filter(m => m.status === 'archived').length
    }
  }

  const statusCounts = getStatusCounts()

  const handleDeleteMenu = (menu: Menu) => {
    setSelectedMenu(menu)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    // TODO: Implement actual delete functionality with Convex
    console.log('Deleting menu:', selectedMenu?.id)
    setDeleteDialogOpen(false)
    setSelectedMenu(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Menus</h1>
          <p className="text-gray-600 mt-1">Create and manage your restaurant menus</p>
        </div>
        <Link href="/dashboard/menus/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Menu
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ChefHat className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Menus</p>
                <p className="text-2xl font-bold">{statusCounts.all}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-green-600" />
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
              <DollarSign className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Avg. Price</p>
                <p className="text-2xl font-bold">$16.50</p>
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
                placeholder="Search menus, restaurants, or cuisine..."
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
                <TabsTrigger value="archived">Archived ({statusCounts.archived})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Menus Table */}
      <Card>
        <CardHeader>
          <CardTitle>Your Menus</CardTitle>
          <CardDescription>
            Manage all your restaurant menus in one place
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Menu Name</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Cuisine</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Avg. Price</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMenus.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="flex flex-col items-center space-y-2">
                      <ChefHat className="h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">No menus found</p>
                      <Link href="/dashboard/menus/new">
                        <Button variant="outline" size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Create your first menu
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredMenus.map((menu) => (
                  <TableRow key={menu.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div>
                          <p className="font-medium">{menu.name}</p>
                          {menu.hasWebsite && (
                            <div className="flex items-center space-x-1 mt-1">
                              <Globe className="h-3 w-3 text-green-600" />
                              <span className="text-xs text-green-600">Has website</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{menu.restaurantName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{menu.cuisine}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(menu.status)}>
                        {menu.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{menu.totalItems}</TableCell>
                    <TableCell>${menu.averagePrice.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(menu.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Menu
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Menu
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          {menu.hasWebsite && (
                            <DropdownMenuItem>
                              <Globe className="h-4 w-4 mr-2" />
                              View Website
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeleteMenu(menu)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Menu</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedMenu?.name}"? This action cannot be undone.
              {selectedMenu?.hasWebsite && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    Warning: This menu has an associated website that will also be affected.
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
              Delete Menu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}