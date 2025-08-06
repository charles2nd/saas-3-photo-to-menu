'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Upload, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Trash2, 
  Download,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileImage,
  Calendar,
  HardDrive,
  Zap,
  Eye
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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

interface MenuImage {
  id: string
  originalFileName: string
  fileSize: number
  mimeType: string
  status: 'uploaded' | 'processing' | 'completed' | 'failed'
  processingProgress?: number
  confidence?: number
  processingTimeMs?: number
  extractedText?: string
  errorMessage?: string
  createdAt: string
  updatedAt: string
  menuId?: string
  menuName?: string
  previewUrl?: string
}

export default function ImagesPage() {
  const { user } = useUser()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedImage, setSelectedImage] = useState<MenuImage | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)

  // Mock data - will be replaced with Convex queries
  const images: MenuImage[] = [
    {
      id: '1',
      originalFileName: 'bella-vista-summer-menu.jpg',
      fileSize: 2847652,
      mimeType: 'image/jpeg',
      status: 'completed',
      confidence: 0.94,
      processingTimeMs: 3420,
      extractedText: 'SUMMER MENU\nAppetizers\nBruschetta Trio - $12\nAntipasti Platter - $18\n...',
      createdAt: '2024-01-25T10:30:00Z',
      updatedAt: '2024-01-25T10:33:20Z',
      menuId: '1',
      menuName: 'Summer Dinner Menu',
      previewUrl: '/api/placeholder/400/300'
    },
    {
      id: '2',
      originalFileName: 'corner-cafe-lunch.png',
      fileSize: 1924876,
      mimeType: 'image/png',
      status: 'processing',
      processingProgress: 65,
      createdAt: '2024-01-25T14:15:00Z',
      updatedAt: '2024-01-25T14:18:30Z',
      previewUrl: '/api/placeholder/400/300'
    },
    {
      id: '3',
      originalFileName: 'sunrise-brunch-menu.jpg',
      fileSize: 3156789,
      mimeType: 'image/jpeg',
      status: 'completed',
      confidence: 0.89,
      processingTimeMs: 4120,
      extractedText: 'WEEKEND BRUNCH\nEggs Benedict - $14\nPancake Stack - $12\n...',
      createdAt: '2024-01-24T09:45:00Z',
      updatedAt: '2024-01-24T09:49:12Z',
      menuId: '3',
      menuName: 'Weekend Brunch',
      previewUrl: '/api/placeholder/400/300'
    },
    {
      id: '4',
      originalFileName: 'blurry-menu-photo.jpg',
      fileSize: 1567234,
      mimeType: 'image/jpeg',
      status: 'failed',
      errorMessage: 'Image quality too low for OCR processing. Please upload a clearer image.',
      createdAt: '2024-01-23T16:20:00Z',
      updatedAt: '2024-01-23T16:22:45Z',
      previewUrl: '/api/placeholder/400/300'
    },
    {
      id: '5',
      originalFileName: 'menu-page-1.jpg',
      fileSize: 4287651,
      mimeType: 'image/jpeg',
      status: 'uploaded',
      createdAt: '2024-01-25T15:30:00Z',
      updatedAt: '2024-01-25T15:30:00Z',
      previewUrl: '/api/placeholder/400/300'
    }
  ]

  const filteredImages = images.filter(image => {
    const matchesSearch = image.originalFileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         image.menuName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || image.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      case 'uploaded':
        return 'bg-gray-100 text-gray-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return CheckCircle
      case 'processing':
        return RefreshCw
      case 'uploaded':
        return Clock
      case 'failed':
        return XCircle
      default:
        return AlertCircle
    }
  }

  const getStatusCounts = () => {
    return {
      all: images.length,
      completed: images.filter(img => img.status === 'completed').length,
      processing: images.filter(img => img.status === 'processing').length,
      uploaded: images.filter(img => img.status === 'uploaded').length,
      failed: images.filter(img => img.status === 'failed').length
    }
  }

  const statusCounts = getStatusCounts()
  const totalSize = images.reduce((sum, img) => sum + img.fileSize, 0)

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleDeleteImage = (image: MenuImage) => {
    setSelectedImage(image)
    setDeleteDialogOpen(true)
  }

  const handlePreviewImage = (image: MenuImage) => {
    setSelectedImage(image)
    setPreviewDialogOpen(true)
  }

  const confirmDelete = () => {
    // TODO: Implement actual delete functionality with Convex
    console.log('Deleting image:', selectedImage?.id)
    setDeleteDialogOpen(false)
    setSelectedImage(null)
  }

  const retryProcessing = (imageId: string) => {
    // TODO: Implement retry functionality with Convex
    console.log('Retrying processing for image:', imageId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Images</h1>
          <p className="text-gray-600 mt-1">Track your uploaded menu images and processing status</p>
        </div>
        <Link href="/dashboard/upload">
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Images
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileImage className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Images</p>
                <p className="text-2xl font-bold">{statusCounts.all}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Processed</p>
                <p className="text-2xl font-bold">{statusCounts.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium">Processing</p>
                <p className="text-2xl font-bold">{statusCounts.processing}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <HardDrive className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Total Size</p>
                <p className="text-2xl font-bold">{formatFileSize(totalSize)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Processing Status Overview */}
      {statusCounts.processing > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <RefreshCw className="h-5 w-5 animate-spin" />
              <span>Currently Processing</span>
            </CardTitle>
            <CardDescription>
              {statusCounts.processing} image{statusCounts.processing !== 1 ? 's' : ''} being processed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {images.filter(img => img.status === 'processing').map(image => (
                <div key={image.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileImage className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {image.originalFileName}
                    </p>
                    <div className="mt-1">
                      <Progress value={image.processingProgress || 0} className="h-2" />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {image.processingProgress || 0}% complete
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search images by filename or menu name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Tabs value={selectedStatus} onValueChange={setSelectedStatus} className="w-auto">
              <TabsList>
                <TabsTrigger value="all">All ({statusCounts.all})</TabsTrigger>
                <TabsTrigger value="completed">Completed ({statusCounts.completed})</TabsTrigger>
                <TabsTrigger value="processing">Processing ({statusCounts.processing})</TabsTrigger>
                <TabsTrigger value="failed">Failed ({statusCounts.failed})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Images Table */}
      <Card>
        <CardHeader>
          <CardTitle>Your Images</CardTitle>
          <CardDescription>
            Manage all your uploaded menu images
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>File Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Menu</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredImages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="flex flex-col items-center space-y-2">
                      <FileImage className="h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">No images found</p>
                      <Link href="/dashboard/upload">
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload your first image
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredImages.map((image) => {
                  const StatusIcon = getStatusIcon(image.status)
                  
                  return (
                    <TableRow key={image.id}>
                      <TableCell>
                        <div 
                          className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                          onClick={() => handlePreviewImage(image)}
                        >
                          {image.previewUrl ? (
                            <Image
                              src={image.previewUrl}
                              alt={image.originalFileName}
                              width={48}
                              height={48}
                              className="rounded-lg object-cover"
                            />
                          ) : (
                            <FileImage className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-gray-900 truncate max-w-xs">
                            {image.originalFileName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {image.mimeType}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <StatusIcon className={`h-4 w-4 ${
                            image.status === 'processing' ? 'animate-spin' : ''
                          }`} />
                          <Badge className={getStatusColor(image.status)}>
                            {image.status}
                          </Badge>
                          {image.status === 'completed' && image.confidence && (
                            <span className="text-xs text-green-600">
                              {Math.round(image.confidence * 100)}% confident
                            </span>
                          )}
                          {image.status === 'processing' && image.processingProgress && (
                            <span className="text-xs text-blue-600">
                              {image.processingProgress}%
                            </span>
                          )}
                        </div>
                        {image.status === 'failed' && image.errorMessage && (
                          <p className="text-xs text-red-600 mt-1 max-w-xs">
                            {image.errorMessage}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        {image.menuName ? (
                          <Link href={`/dashboard/menus/${image.menuId}`}>
                            <span className="text-blue-600 hover:underline">
                              {image.menuName}
                            </span>
                          </Link>
                        ) : (
                          <span className="text-gray-400">Not linked</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{formatFileSize(image.fileSize)}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(image.createdAt).toLocaleDateString()}</span>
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
                            <DropdownMenuItem onClick={() => handlePreviewImage(image)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Preview
                            </DropdownMenuItem>
                            {image.status === 'failed' && (
                              <DropdownMenuItem onClick={() => retryProcessing(image.id)}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Retry Processing
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteImage(image)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedImage?.originalFileName}</DialogTitle>
            <DialogDescription>
              {selectedImage?.status === 'completed' && selectedImage.confidence && (
                <>OCR Confidence: {Math.round(selectedImage.confidence * 100)}%</>
              )}
              {selectedImage?.processingTimeMs && (
                <> • Processing time: {(selectedImage.processingTimeMs / 1000).toFixed(1)}s</>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedImage?.previewUrl && (
              <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                <Image
                  src={selectedImage.previewUrl}
                  alt={selectedImage.originalFileName}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            {selectedImage?.extractedText && (
              <div>
                <h4 className="font-semibold mb-2">Extracted Text:</h4>
                <div className="bg-gray-50 p-4 rounded-lg max-h-40 overflow-y-auto">
                  <pre className="text-sm whitespace-pre-wrap">{selectedImage.extractedText}</pre>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Image</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedImage?.originalFileName}"? This action cannot be undone.
              {selectedImage?.menuId && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    Warning: This image is linked to a menu. Deleting it may affect menu functionality.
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
              Delete Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}