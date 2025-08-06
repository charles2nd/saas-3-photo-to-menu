'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useQuery } from 'convex/react'
import { 
  Upload, 
  FileImage, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  ArrowLeft,
  Clock,
  TrendingUp
} from 'lucide-react'

import { api } from '@/convex/_generated/api'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import FileUploadDropzone from '@/components/upload/FileUploadDropzone'
import { useConvexFileUpload } from '@/hooks/useConvexFileUpload'
import { formatBytes, type FileUploadState } from '@/lib/upload-utils'

export default function UploadPage() {
  const router = useRouter()
  const { user } = useUser()
  const [selectedFiles, setSelectedFiles] = useState<FileUploadState[]>([])
  const [isUploading, setIsUploading] = useState(false)
  
  const {
    uploadFiles,
    uploading,
    uploadProgress,
    completedUploads,
    errors,
    clearErrors,
    resetUploads,
  } = useConvexFileUpload()

  // Query user's recent images and processing stats
  const userImages = useQuery(api.menuImages.getUserImages, { limit: 10 })
  const processingStats = useQuery(api.menuImages.getProcessingStats, {})

  const handleFilesSelected = (files: FileUploadState[]) => {
    setSelectedFiles(files)
    clearErrors()
  }

  const handleStartUpload = async () => {
    if (selectedFiles.length === 0) return
    
    setIsUploading(true)
    try {
      await uploadFiles(selectedFiles)
    } finally {
      setIsUploading(false)
    }
  }

  const handleReset = () => {
    setSelectedFiles([])
    clearErrors()
    resetUploads()
  }

  const getUploadSummary = () => {
    const total = selectedFiles.length
    const completed = Object.values(uploadProgress).filter(p => p.status === 'completed').length
    const failed = Object.values(uploadProgress).filter(p => p.status === 'failed').length
    const inProgress = Object.values(uploadProgress).filter(p => p.status === 'uploading').length
    
    return { total, completed, failed, inProgress }
  }

  const { total, completed, failed, inProgress } = getUploadSummary()
  const hasUploads = total > 0
  const allCompleted = hasUploads && completed + failed === total

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Upload Menu Images</h1>
              <p className="text-gray-600 mt-1">
                Upload your menu images to extract text and create your website
              </p>
            </div>
          </div>

          {/* User Stats */}
          {processingStats ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <FileImage className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="text-2xl font-bold">{processingStats.total}</p>
                      <p className="text-xs text-gray-600">Total Images</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="text-2xl font-bold">{processingStats.completed}</p>
                      <p className="text-xs text-gray-600">Processed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="text-2xl font-bold">{processingStats.processing}</p>
                      <p className="text-xs text-gray-600">Processing</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-purple-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {processingStats.averageConfidence ? 
                          `${Math.round(processingStats.averageConfidence * 100)}%` : 
                          '0%'
                        }
                      </p>
                      <p className="text-xs text-gray-600">Avg Confidence</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Skeleton className="h-5 w-5 rounded" />
                      <div>
                        <Skeleton className="h-8 w-12 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Main Upload Area */}
          <div className="lg:col-span-2 space-y-4 lg:space-y-6">
            {/* Upload Component */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="h-5 w-5" />
                  <span>Select Menu Images</span>
                </CardTitle>
                <CardDescription>
                  Upload JPG, PNG, or PDF files up to 10MB each. Maximum 10 files per batch.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FileUploadDropzone
                  onFilesSelected={handleFilesSelected}
                  uploadProgress={uploadProgress}
                  disabled={uploading}
                  maxFiles={10}
                />
              </CardContent>
            </Card>

            {/* Upload Progress & Controls */}
            {hasUploads && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Upload Progress</CardTitle>
                    <div className="flex space-x-2">
                      {!allCompleted && (
                        <Button
                          onClick={handleStartUpload}
                          disabled={uploading || total === 0}
                          className="flex items-center space-x-2"
                        >
                          {uploading ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" />
                              <span>Start Upload</span>
                            </>
                          )}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={handleReset}
                        disabled={uploading}
                      >
                        Reset
                      </Button>
                    </div>
                  </div>
                  {hasUploads && (
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Total: {total}</span>
                      {completed > 0 && (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Completed: {completed}
                        </Badge>
                      )}
                      {inProgress > 0 && (
                        <Badge variant="secondary">
                          Uploading: {inProgress}
                        </Badge>
                      )}
                      {failed > 0 && (
                        <Badge variant="destructive">
                          Failed: {failed}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {/* Progress for each file */}
                  {selectedFiles.map((fileState) => {
                    const progress = uploadProgress[fileState.id]
                    return (
                      <div key={fileState.id} className="mb-4 last:mb-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium truncate max-w-xs">
                            {fileState.file.name}
                          </span>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">
                              {formatBytes(fileState.file.size)}
                            </span>
                            {progress && progress.status === 'completed' && (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            )}
                            {progress && progress.status === 'failed' && (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                          </div>
                        </div>
                        {progress && progress.status === 'uploading' && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress.progress}%` }}
                            />
                          </div>
                        )}
                        {progress && progress.error && (
                          <p className="text-xs text-red-600 mt-1">{progress.error}</p>
                        )}
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            )}

            {/* Error Messages */}
            {errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    {errors.map((error, index) => (
                      <p key={index}>{error}</p>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* Success Message */}
            {allCompleted && failed === 0 && completed > 0 && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Successfully uploaded {completed} files! Your images are now being processed for text extraction.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Sidebar - Recent Uploads */}
          <div className="space-y-4 lg:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Uploads</CardTitle>
                <CardDescription>
                  Your recently uploaded menu images
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {userImages === undefined ? (
                  // Loading skeleton
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                      <Skeleton className="h-8 w-8 rounded" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-3/4 mb-1" />
                        <div className="flex items-center space-x-2">
                          <Skeleton className="h-3 w-16" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : userImages && userImages.length > 0 ? (
                  userImages.slice(0, 5).map((image) => (
                    <div key={image._id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                      <FileImage className="h-8 w-8 text-blue-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {image.originalFileName}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant={
                              image.status === 'completed' ? 'default' :
                              image.status === 'failed' ? 'destructive' :
                              image.status === 'processing' ? 'secondary' : 'outline'
                            }
                            className="text-xs"
                          >
                            {image.status}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {formatBytes(image.fileSize)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-600 text-center py-4">
                    No uploads yet
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Upload Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Upload Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600 space-y-2">
                  <p className="flex items-start space-x-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span>Use high-quality images for better text extraction</span>
                  </p>
                  <p className="flex items-start space-x-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span>Ensure text is clearly visible and not blurry</span>
                  </p>
                  <p className="flex items-start space-x-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span>PDF files are supported for digital menus</span>
                  </p>
                  <p className="flex items-start space-x-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span>Maximum file size is 10MB per image</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}