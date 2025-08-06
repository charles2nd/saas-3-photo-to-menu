# Menu Image Upload System

A comprehensive, production-ready file upload system for the photo-to-menu SaaS platform.

## Features

✅ **Drag & Drop Interface**
- Modern drag-and-drop UI with visual feedback
- Click-to-browse fallback for all devices
- Real-time file validation and preview

✅ **File Support & Validation**
- Supports JPG, PNG, and PDF formats
- 10MB file size limit per file
- Maximum 10 files per batch upload
- Duplicate file detection and removal

✅ **Progress Tracking**
- Individual file upload progress bars
- Batch upload status tracking
- Real-time status updates (pending → uploading → completed/failed)

✅ **Error Handling**
- Comprehensive error messages
- Graceful failure recovery
- User-friendly error notifications

✅ **Mobile Responsive**
- Optimized for all screen sizes
- Touch-friendly interface
- Responsive grid layouts

✅ **Convex Integration**
- Seamless integration with Convex database
- Automatic OCR processing pipeline
- User authentication and access control

## File Structure

```
components/
├── ui/                          # shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   ├── progress.tsx
│   ├── alert.tsx
│   ├── badge.tsx
│   ├── input.tsx
│   └── skeleton.tsx
└── upload/
    ├── FileUploadDropzone.tsx   # Main upload component
    └── UploadResults.tsx        # Upload results display

hooks/
└── useConvexFileUpload.ts       # Upload logic and state management

lib/
└── upload-utils.ts              # Utility functions for validation and formatting

app/
└── dashboard/
    └── upload/
        └── page.tsx             # Main upload page
```

## Components

### FileUploadDropzone
Main drag-and-drop upload component with:
- File validation and preview generation
- Progress tracking integration
- Mobile-responsive design
- Error handling and user feedback

### useConvexFileUpload Hook
Custom hook managing:
- File upload state and progress
- Batch upload processing
- Error handling and recovery
- Convex database integration

### Upload Utils
Utility functions for:
- File type validation
- Size checking and formatting
- Preview generation
- Duplicate detection

## Usage

### Basic Implementation
```typescript
import FileUploadDropzone from '@/components/upload/FileUploadDropzone'
import { useConvexFileUpload } from '@/hooks/useConvexFileUpload'

function MyUploadPage() {
  const { uploadFiles, uploading, uploadProgress } = useConvexFileUpload()
  
  const handleFilesSelected = (files) => {
    uploadFiles(files)
  }
  
  return (
    <FileUploadDropzone
      onFilesSelected={handleFilesSelected}
      uploadProgress={uploadProgress}
      disabled={uploading}
      maxFiles={10}
    />
  )
}
```

### File Validation
```typescript
import { validateFiles } from '@/lib/upload-utils'

const validation = validateFiles(selectedFiles)
if (!validation.isValid) {
  console.log('Validation errors:', validation.errors)
}
```

## Configuration

### File Limits
```typescript
// lib/upload-utils.ts
export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
export const MAX_FILES_PER_BATCH = 10

export const ACCEPTED_FILE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'application/pdf': ['.pdf'],
}
```

### Upload Settings
```typescript
// hooks/useConvexFileUpload.ts
const CONCURRENT_UPLOADS = 3 // Process 3 files simultaneously
```

## Mobile Responsiveness

The upload system is fully responsive with:

- **Mobile (< 640px)**: Single column layout, optimized touch targets
- **Tablet (640px - 1024px)**: Adapted spacing and component sizes  
- **Desktop (> 1024px)**: Full multi-column layout with sidebar

Key responsive features:
- Adaptive padding and spacing
- Touch-optimized drag zones
- Responsive text sizing
- Mobile-friendly progress indicators

## Error Handling

### Validation Errors
- File size too large
- Invalid file type
- Too many files selected
- Network connectivity issues

### Upload Errors
- Server errors with retry capability
- Storage quota exceeded
- Authentication failures
- Processing failures

### User Feedback
- Real-time validation messages
- Progress indicators with status
- Success/error alerts
- Loading states with skeletons

## Integration with Convex

The system integrates with your existing Convex schema:

```typescript
// Convex mutations used:
- api.menuImages.createImageRecord
- api.menuImages.getUserImages
- api.menuImages.getProcessingStats
```

### Automatic Processing
After successful upload:
1. File stored in Convex storage
2. Image record created in database
3. OCR processing automatically triggered
4. User notified of processing status

## Performance Optimizations

- **Lazy Loading**: Components load on demand
- **Batch Processing**: Uploads processed in controlled batches  
- **Progress Streaming**: Real-time progress updates
- **Error Boundaries**: Graceful error recovery
- **Memory Management**: Efficient file handling

## Accessibility

- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: ARIA labels and descriptions
- **Color Contrast**: WCAG AA compliant
- **Focus Management**: Logical tab order
- **Alternative Text**: Meaningful alt text for images

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Security

- Client-side file validation
- Server-side verification
- User authentication required
- File size and type restrictions
- Storage quota enforcement

---

## Next Steps

1. **Production Setup**: Configure Convex storage endpoints
2. **OCR Integration**: Connect with your preferred OCR service
3. **Monitoring**: Add upload analytics and error tracking
4. **Performance**: Implement caching and CDN integration
5. **Testing**: Add comprehensive test coverage