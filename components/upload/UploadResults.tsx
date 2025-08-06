'use client'

import React from 'react'
import { CheckCircle2, AlertCircle, Clock, FileImage, Eye, Download } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { formatBytes } from '@/lib/upload-utils'
import { Doc } from '@/convex/_generated/dataModel'

interface UploadResultsProps {
  images: Doc<"menuImages">[]
  loading?: boolean
}

export default function UploadResults({ images, loading = false }: UploadResultsProps) {
  const getStatusIcon = (status: Doc<"menuImages">['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-500 animate-pulse" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: Doc<"menuImages">['status']) => {
    switch (status) {
      case 'completed':
        return 'default'
      case 'failed':
        return 'destructive'
      case 'processing':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  const getProcessingProgress = (image: Doc<"menuImages">) => {
    if (image.status === 'completed') return 100
    if (image.status === 'processing') return 50
    if (image.status === 'failed') return 0
    return 0
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-gray-200 rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileImage className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No images uploaded yet</h3>
          <p className="text-gray-600">Upload your first menu image to get started</p>
        </CardContent>
      </Card>
    )
  }

  const stats = {
    total: images.length,
    completed: images.filter(img => img.status === 'completed').length,
    processing: images.filter(img => img.status === 'processing').length,
    failed: images.filter(img => img.status === 'failed').length,
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.processing}</div>
            <div className="text-sm text-gray-600">Processing</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </CardContent>
        </Card>
      </div>

      {/* Images List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Upload Results</h3>
        
        {images.map((image) => (
          <Card key={image._id}>
            <CardContent className="p-4">
              <div className="flex items-start space-x-4">
                {/* File Icon/Preview */}
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileImage className="h-8 w-8 text-gray-500" />
                  </div>
                </div>

                {/* File Details */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-gray-900 truncate max-w-xs">
                        {image.originalFileName}
                      </h4>
                      {getStatusIcon(image.status)}
                      <Badge variant={getStatusColor(image.status)} className="text-xs">
                        {image.status.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {image.status === 'completed' && image.extractedText && (
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View Text
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>

                  {/* File Metadata */}
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{formatBytes(image.fileSize)}</span>
                    <span>•</span>
                    <span>{image.mimeType}</span>
                    <span>•</span>
                    <span>Uploaded {formatDate(image.createdAt)}</span>
                  </div>

                  {/* Processing Progress */}
                  {image.status === 'processing' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Processing...</span>
                        <span className="text-gray-600">50%</span>
                      </div>
                      <Progress value={50} className="h-2" />
                    </div>
                  )}

                  {/* Success Details */}
                  {image.status === 'completed' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-green-600 font-medium">
                          Processing completed successfully
                        </span>
                        {image.confidence && (
                          <span className="text-sm text-gray-600">
                            Confidence: {Math.round(image.confidence * 100)}%
                          </span>
                        )}
                      </div>
                      {image.extractedText && (
                        <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {image.extractedText.length > 200 
                              ? `${image.extractedText.substring(0, 200)}...` 
                              : image.extractedText
                            }
                          </p>
                        </div>
                      )}
                      {image.processingTimeMs && (
                        <div className="text-xs text-gray-500">
                          Processed in {Math.round(image.processingTimeMs / 1000)}s
                        </div>
                      )}
                    </div>
                  )}

                  {/* Error Details */}
                  {image.status === 'failed' && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-2">
                          <p className="font-medium">Processing failed</p>
                          {image.errorMessage && (
                            <p className="text-sm">{image.errorMessage}</p>
                          )}
                          {image.processingLog && (
                            <details className="text-sm">
                              <summary className="cursor-pointer">View details</summary>
                              <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-x-auto">
                                {image.processingLog}
                              </pre>
                            </details>
                          )}
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}