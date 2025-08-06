'use client'

import { useState, useCallback } from 'react'
import { useMutation, useAction } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import {
  type FileUploadState,
  createFileMetadata,
  UploadErrorMessages
} from '@/lib/upload-utils'

interface UploadProgress {
  fileId: string
  progress: number
  status: FileUploadState['status']
  error?: string
  storageId?: Id<"_storage">
}

interface UseFileUploadReturn {
  uploadFiles: (files: FileUploadState[]) => Promise<void>
  uploading: boolean
  uploadProgress: Record<string, UploadProgress>
  completedUploads: Id<"menuImages">[]
  errors: string[]
  clearErrors: () => void
}

export function useFileUpload(): UseFileUploadReturn {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<Record<string, UploadProgress>>({})
  const [completedUploads, setCompletedUploads] = useState<Id<"menuImages">[]>([])
  const [errors, setErrors] = useState<string[]>([])

  const createImageRecord = useMutation(api.menuImages.createImageRecord)

  const updateProgress = useCallback((fileId: string, update: Partial<UploadProgress>) => {
    setUploadProgress(prev => ({
      ...prev,
      [fileId]: { ...prev[fileId], ...update }
    }))
  }, [])

  const uploadToConvexStorage = useCallback(async (file: File, onProgress?: (progress: number) => void): Promise<Id<"_storage">> => {
    try {
      // For now, we'll use a simplified approach with direct Convex storage
      // In a real implementation, you'd use convex.mutation("_storage:generateUploadUrl")
      // and then upload to that URL
      
      // Simulate upload progress
      if (onProgress) {
        const progressInterval = setInterval(() => {
          onProgress(Math.min(70, Math.random() * 70))
        }, 200)

        setTimeout(() => {
          clearInterval(progressInterval)
          onProgress(70)
        }, 1000)
      }

      // For now, return a mock storage ID
      // In production, this would be the actual storage ID from Convex
      const mockStorageId = `kg2${Date.now()}${Math.random().toString(36).substring(2)}` as Id<"_storage">
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1200))
      
      return mockStorageId
    } catch (error) {
      console.error('Convex storage upload failed:', error)
      throw new Error(UploadErrorMessages.UPLOAD_FAILED)
    }
  }, [])

  const uploadSingleFile = useCallback(async (fileState: FileUploadState): Promise<Id<"menuImages"> | null> => {
    const { id, file } = fileState

    try {
      // Initialize progress tracking
      updateProgress(id, {
        fileId: id,
        progress: 0,
        status: 'uploading'
      })

      // Step 1: Upload to Convex storage (0-70%)
      updateProgress(id, { progress: 10 })
      
      const storageId = await uploadToConvexStorage(file, (progress) => {
        updateProgress(id, { progress })
      })
      
      updateProgress(id, { 
        progress: 70,
        storageId
      })

      // Step 2: Create image record in database (70-90%)
      const metadata = createFileMetadata(file)
      
      const imageId = await createImageRecord({
        originalFileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        storageId,
        metadata: {
          width: undefined, // These would come from image processing
          height: undefined,
          format: metadata.extension,
          colorProfile: undefined,
        }
      })

      updateProgress(id, { progress: 90 })

      // Step 3: Complete (90-100%)
      updateProgress(id, {
        progress: 100,
        status: 'completed'
      })

      return imageId

    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : UploadErrorMessages.UPLOAD_FAILED

      updateProgress(id, {
        status: 'failed',
        error: errorMessage
      })

      setErrors(prev => [...prev, `${file.name}: ${errorMessage}`])
      return null
    }
  }, [updateProgress, createImageRecord, uploadToConvexStorage])

  const uploadFiles = useCallback(async (files: FileUploadState[]) => {
    if (files.length === 0) return

    setUploading(true)
    setErrors([])
    setCompletedUploads([])
    
    // Initialize progress for all files
    const initialProgress: Record<string, UploadProgress> = {}
    files.forEach(file => {
      initialProgress[file.id] = {
        fileId: file.id,
        progress: 0,
        status: 'pending'
      }
    })
    setUploadProgress(initialProgress)

    try {
      // Upload files in parallel with controlled concurrency
      const CONCURRENT_UPLOADS = 3
      const uploadPromises: Promise<Id<"menuImages"> | null>[] = []
      
      for (let i = 0; i < files.length; i += CONCURRENT_UPLOADS) {
        const batch = files.slice(i, i + CONCURRENT_UPLOADS)
        const batchPromises = batch.map(file => uploadSingleFile(file))
        
        const batchResults = await Promise.all(batchPromises)
        uploadPromises.push(...batchResults)
        
        // Small delay between batches to avoid overwhelming the server
        if (i + CONCURRENT_UPLOADS < files.length) {
          await new Promise(resolve => setTimeout(resolve, 100))
        }
      }

      const results = await Promise.all(uploadPromises)
      const successful = results.filter((id): id is Id<"menuImages"> => id !== null)
      
      setCompletedUploads(successful)

      // Show summary
      const successCount = successful.length
      const failCount = files.length - successCount

      if (failCount > 0) {
        setErrors(prev => [
          ...prev,
          `${successCount} files uploaded successfully, ${failCount} failed`
        ])
      }

    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : UploadErrorMessages.SERVER_ERROR

      setErrors(prev => [...prev, errorMessage])
    } finally {
      setUploading(false)
    }
  }, [uploadSingleFile])

  const clearErrors = useCallback(() => {
    setErrors([])
  }, [])

  return {
    uploadFiles,
    uploading,
    uploadProgress,
    completedUploads,
    errors,
    clearErrors,
  }
}