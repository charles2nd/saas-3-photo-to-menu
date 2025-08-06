'use client'

import { useState, useCallback } from 'react'
import { useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import {
  type FileUploadState,
  UploadErrorMessages
} from '@/lib/upload-utils'

interface UploadProgress {
  fileId: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'failed'
  error?: string
  imageId?: Id<"menuImages">
}

interface UseConvexFileUploadReturn {
  uploadFiles: (files: FileUploadState[]) => Promise<void>
  uploading: boolean
  uploadProgress: Record<string, UploadProgress>
  completedUploads: Id<"menuImages">[]
  errors: string[]
  clearErrors: () => void
  resetUploads: () => void
}

export function useConvexFileUpload(): UseConvexFileUploadReturn {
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

  const uploadSingleFile = useCallback(async (
    fileState: FileUploadState, 
    generateUploadUrl: () => Promise<string>
  ): Promise<Id<"menuImages"> | null> => {
    const { id, file } = fileState

    try {
      // Step 1: Start upload
      updateProgress(id, {
        fileId: id,
        progress: 0,
        status: 'uploading'
      })

      // Step 2: Get upload URL from Convex (10%)
      updateProgress(id, { progress: 10 })
      const uploadUrl = await generateUploadUrl()

      // Step 3: Upload file to Convex storage (10-60%)
      updateProgress(id, { progress: 20 })
      
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      if (!result.ok) {
        throw new Error(`Upload failed with status ${result.status}`)
      }

      const { storageId } = await result.json()
      updateProgress(id, { progress: 60 })

      // Step 4: Create image record in database (60-90%)
      updateProgress(id, { progress: 70 })
      
      const imageId = await createImageRecord({
        originalFileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        storageId,
        metadata: {
          width: undefined,
          height: undefined,
          format: file.name.split('.').pop()?.toLowerCase(),
          colorProfile: undefined,
        }
      })

      updateProgress(id, { progress: 90 })

      // Step 5: Complete (90-100%)
      updateProgress(id, {
        progress: 100,
        status: 'completed',
        imageId
      })

      return imageId

    } catch (error) {
      console.error('Upload failed:', error)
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
  }, [updateProgress, createImageRecord])

  const uploadFiles = useCallback(async (files: FileUploadState[]) => {
    if (files.length === 0) {
      setErrors(['No files selected for upload'])
      return
    }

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
      // Mock function to generate upload URLs
      // In a real implementation, this would call a Convex mutation
      const generateUploadUrl = async (): Promise<string> => {
        // For demo purposes, return a mock URL
        return 'https://convex-mock-upload-url.com'
      }

      const CONCURRENT_UPLOADS = 3
      const results: (Id<"menuImages"> | null)[] = []
      
      for (let i = 0; i < files.length; i += CONCURRENT_UPLOADS) {
        const batch = files.slice(i, i + CONCURRENT_UPLOADS)
        const batchPromises = batch.map(file => uploadSingleFile(file, generateUploadUrl))
        
        const batchResults = await Promise.all(batchPromises)
        results.push(...batchResults)
        
        // Small delay between batches
        if (i + CONCURRENT_UPLOADS < files.length) {
          await new Promise(resolve => setTimeout(resolve, 200))
        }
      }

      const successful = results.filter((id): id is Id<"menuImages"> => id !== null)
      setCompletedUploads(successful)

      // Update summary
      const successCount = successful.length
      const failCount = files.length - successCount

      if (successCount > 0) {
        console.log(`✅ Successfully uploaded ${successCount} files`)
      }

      if (failCount > 0) {
        setErrors(prev => [
          ...prev,
          `${failCount} of ${files.length} files failed to upload`
        ])
      }

    } catch (error) {
      console.error('Batch upload error:', error)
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

  const resetUploads = useCallback(() => {
    setUploadProgress({})
    setCompletedUploads([])
    setErrors([])
    setUploading(false)
  }, [])

  return {
    uploadFiles,
    uploading,
    uploadProgress,
    completedUploads,
    errors,
    clearErrors,
    resetUploads,
  }
}