// File upload utility functions for menu image upload system

export const ACCEPTED_FILE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'application/pdf': ['.pdf'],
} as const

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes
export const MAX_FILES_PER_BATCH = 10

export type AcceptedFileType = keyof typeof ACCEPTED_FILE_TYPES

export interface FileValidationResult {
  isValid: boolean
  errors: string[]
}

export interface FileUploadState {
  id: string
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'failed'
  error?: string
  preview?: string
  storageId?: string
}

/**
 * Validates a single file against our upload requirements
 */
export function validateFile(file: File): FileValidationResult {
  const errors: string[] = []

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    errors.push(`File size must be less than ${formatBytes(MAX_FILE_SIZE)}`)
  }

  // Check file type
  if (!isAcceptedFileType(file.type)) {
    const acceptedTypes = Object.values(ACCEPTED_FILE_TYPES).flat().join(', ')
    errors.push(`File type not supported. Accepted types: ${acceptedTypes}`)
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Validates multiple files for batch upload
 */
export function validateFiles(files: File[]): FileValidationResult {
  const errors: string[] = []

  if (files.length === 0) {
    errors.push('Please select at least one file')
    return { isValid: false, errors }
  }

  if (files.length > MAX_FILES_PER_BATCH) {
    errors.push(`Maximum ${MAX_FILES_PER_BATCH} files allowed per batch`)
  }

  // Validate each file individually
  files.forEach((file, index) => {
    const fileValidation = validateFile(file)
    if (!fileValidation.isValid) {
      errors.push(`File ${index + 1} (${file.name}): ${fileValidation.errors.join(', ')}`)
    }
  })

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Checks if a file type is accepted
 */
export function isAcceptedFileType(mimeType: string): mimeType is AcceptedFileType {
  return mimeType in ACCEPTED_FILE_TYPES
}

/**
 * Formats bytes into human-readable format
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Creates a preview URL for image files
 */
export function createFilePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      resolve('') // No preview for non-image files
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Generates a unique ID for file tracking
 */
export function generateFileId(): string {
  return `file_${Date.now()}_${Math.random().toString(36).substring(2)}`
}

/**
 * Gets file extension from filename
 */
export function getFileExtension(filename: string): string {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase()
}

/**
 * Checks if file is an image
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/')
}

/**
 * Checks if file is a PDF
 */
export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf'
}

/**
 * Creates file metadata for Convex storage
 */
export function createFileMetadata(file: File) {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    extension: getFileExtension(file.name),
    isImage: isImageFile(file),
    isPdf: isPdfFile(file),
  }
}

/**
 * Converts FileList to File array
 */
export function fileListToArray(fileList: FileList | null): File[] {
  if (!fileList) return []
  return Array.from(fileList)
}

/**
 * Removes duplicates from file list based on name and size
 */
export function removeDuplicateFiles(files: File[]): File[] {
  const seen = new Set<string>()
  return files.filter(file => {
    const key = `${file.name}_${file.size}`
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

/**
 * Error messages for common upload scenarios
 */
export const UploadErrorMessages = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection and try again.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  FILE_TOO_LARGE: 'File is too large. Maximum size is 10MB.',
  INVALID_FILE_TYPE: 'Invalid file type. Only JPG, PNG, and PDF files are allowed.',
  UPLOAD_FAILED: 'Upload failed. Please try again.',
  MAX_FILES_EXCEEDED: `Maximum ${MAX_FILES_PER_BATCH} files allowed per batch.`,
  NO_FILES_SELECTED: 'Please select files to upload.',
} as const