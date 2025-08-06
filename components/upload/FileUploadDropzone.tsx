'use client'

import React, { useCallback, useState, useRef } from 'react'
import { Upload, X, FileImage, FileText, AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  validateFiles,
  formatBytes,
  createFilePreview,
  generateFileId,
  isImageFile,
  isPdfFile,
  fileListToArray,
  removeDuplicateFiles,
  type FileUploadState
} from '@/lib/upload-utils'

interface FileUploadDropzoneProps {
  onFilesSelected: (files: FileUploadState[]) => void
  uploadProgress?: Record<string, any>
  maxFiles?: number
  disabled?: boolean
  className?: string
}

export default function FileUploadDropzone({
  onFilesSelected,
  uploadProgress = {},
  maxFiles = 10,
  disabled = false,
  className
}: FileUploadDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileUploadState[]>([])
  const [validationError, setValidationError] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragOver(true)
    }
  }, [disabled])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const processFiles = useCallback(async (files: File[]) => {
    setValidationError('')
    
    // Remove duplicates and limit files
    const uniqueFiles = removeDuplicateFiles(files)
    const limitedFiles = uniqueFiles.slice(0, maxFiles)
    
    // Validate files
    const validation = validateFiles(limitedFiles)
    if (!validation.isValid) {
      setValidationError(validation.errors.join('. '))
      return
    }

    // Create file upload states with previews
    const fileStates: FileUploadState[] = await Promise.all(
      limitedFiles.map(async (file) => {
        const preview = await createFilePreview(file).catch(() => '')
        return {
          id: generateFileId(),
          file,
          progress: 0,
          status: 'pending' as const,
          preview
        }
      })
    )

    setSelectedFiles(fileStates)
    onFilesSelected(fileStates)
  }, [maxFiles, onFilesSelected])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    if (disabled) return

    const droppedFiles = fileListToArray(e.dataTransfer.files)
    await processFiles(droppedFiles)
  }, [disabled, processFiles])

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = fileListToArray(e.target.files)
    await processFiles(selectedFiles)
    
    // Reset input value to allow re-selecting the same files
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [processFiles])

  const handleBrowseClick = () => {
    if (!disabled) {
      fileInputRef.current?.click()
    }
  }

  const removeFile = (fileId: string) => {
    const updatedFiles = selectedFiles.filter(file => file.id !== fileId)
    setSelectedFiles(updatedFiles)
    onFilesSelected(updatedFiles)
  }

  const clearAllFiles = () => {
    setSelectedFiles([])
    onFilesSelected([])
    setValidationError('')
  }

  const getFileIcon = (file: File) => {
    if (isImageFile(file)) {
      return <FileImage className="h-8 w-8 text-blue-500" />
    }
    if (isPdfFile(file)) {
      return <FileText className="h-8 w-8 text-red-500" />
    }
    return <FileText className="h-8 w-8 text-gray-500" />
  }

  const getStatusIcon = (status: FileUploadState['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-4 sm:p-6 lg:p-8 text-center transition-colors",
          isDragOver && !disabled
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-gray-400",
          disabled && "opacity-50 cursor-not-allowed",
          !disabled && "cursor-pointer hover:bg-gray-50"
        )}
        onClick={handleBrowseClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
        
        <div className="flex flex-col items-center space-y-4">
          <div className="p-3 bg-gray-100 rounded-full">
            <Upload className="h-8 w-8 text-gray-600" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">
              Drop your menu images here
            </h3>
            <p className="text-sm text-gray-600">
              Or click to browse files
            </p>
            <p className="text-xs text-gray-500 px-2">
              Supports JPG, PNG, and PDF files up to 10MB each
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={handleBrowseClick}
          >
            Select Files
          </Button>
        </div>

        {isDragOver && !disabled && (
          <div className="absolute inset-0 bg-primary/10 border-2 border-primary border-dashed rounded-lg flex items-center justify-center">
            <p className="text-primary font-medium">Drop files here</p>
          </div>
        )}
      </div>

      {/* Validation Error */}
      {validationError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">
              Selected Files ({selectedFiles.length})
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllFiles}
              disabled={disabled}
            >
              Clear All
            </Button>
          </div>

          <div className="grid gap-3">
            {selectedFiles.map((fileState) => (
              <div
                key={fileState.id}
                className="flex items-center space-x-3 p-2 sm:p-3 bg-gray-50 rounded-lg border"
              >
                {/* File Icon/Preview */}
                <div className="flex-shrink-0">
                  {fileState.preview ? (
                    <img
                      src={fileState.preview}
                      alt={fileState.file.name}
                      className="h-10 w-10 sm:h-12 sm:w-12 object-cover rounded border"
                    />
                  ) : (
                    getFileIcon(fileState.file)
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center space-x-2">
                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                      {fileState.file.name}
                    </p>
                    {getStatusIcon(fileState.status)}
                  </div>
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>{formatBytes(fileState.file.size)}</span>
                    <span>•</span>
                    <Badge
                      variant={
                        fileState.status === 'completed' ? 'default' :
                        fileState.status === 'failed' ? 'destructive' :
                        fileState.status === 'uploading' ? 'secondary' : 'outline'
                      }
                    >
                      {fileState.status}
                    </Badge>
                  </div>

                  {/* Progress Bar */}
                  {((uploadProgress[fileState.id] && uploadProgress[fileState.id].status === 'uploading') || fileState.status === 'uploading') && (
                    <Progress 
                      value={uploadProgress[fileState.id]?.progress || fileState.progress || 0} 
                      className="h-1" 
                    />
                  )}

                  {/* Error Message */}
                  {fileState.error && (
                    <p className="text-xs text-red-600">{fileState.error}</p>
                  )}
                </div>

                {/* Remove Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(fileState.id)}
                  disabled={disabled || fileState.status === 'uploading'}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}