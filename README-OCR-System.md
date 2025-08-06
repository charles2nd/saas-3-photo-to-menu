# OCR System Documentation

This document describes the comprehensive OCR (Optical Character Recognition) system implemented for the photo-to-menu SaaS platform.

## Overview

The OCR system processes menu images and extracts structured data including:
- Menu categories and sections  
- Item names and descriptions
- Prices (with currency parsing)
- Dietary labels (vegetarian, vegan, gluten-free, etc.)
- Special items and featured dishes
- Menu variations and sizes
- Allergen information

## Architecture

### Core Components

1. **`convex/ocrProcessor.ts`** - Main OCR processing engine
2. **`convex/menuImages.ts`** - Image management and processing workflow
3. **OpenAI Vision API** - Primary OCR provider
4. **Google Cloud Vision API** - Fallback OCR provider

### Processing Flow

1. User uploads menu image → `createImageRecord()`
2. Image record created with "uploaded" status
3. OCR processing scheduled → `processImage()`
4. Image processed using `processImageOCR()`
5. Structured data extracted and stored
6. Menu records created → `createMenuFromOCR()`
7. Status updated to "completed" or "failed"

## API Providers

### OpenAI Vision API (Primary)

**Advantages:**
- Superior structured data extraction
- Better context understanding
- JSON response format support
- High accuracy for complex layouts

**Requirements:**
- `OPENAI_API_KEY` environment variable
- GPT-4 Vision model access

### Google Cloud Vision API (Fallback)

**Advantages:**
- Reliable text detection
- Good OCR confidence scores
- Cost-effective for high volume

**Requirements:**
- `GOOGLE_CLOUD_API_KEY` environment variable
- Google Cloud project with Vision API enabled

## Features

### Rate Limiting & Retry Logic

```typescript
interface RateLimitConfig {
  maxRetries: number;          // Default: 3
  baseDelayMs: number;         // Default: 1000ms  
  maxDelayMs: number;          // Default: 30000ms
  backoffMultiplier: number;   // Default: 2 (exponential)
}
```

### Batch Processing

Process multiple images with controlled rate limiting:

```typescript
await ctx.runAction(api.menuImages.batchProcessImages, {
  imageIds: ["id1", "id2", "id3"],
  batchSize: 3,           // Process 3 at a time
  delayMs: 2000,          // 2 second delay between batches
  preferredProvider: "openai"
});
```

### Error Handling

- Automatic provider fallback
- Exponential backoff retry logic
- Comprehensive error logging
- Graceful degradation

### Queue Management

Monitor processing status:

```typescript
const queueStatus = await ctx.runQuery(api.menuImages.getProcessingQueue, {
  status: "processing",
  limit: 20
});
```

## Data Extraction

### Structured Output Format

```typescript
interface MenuCategory {
  name: string;
  description?: string;
  items: MenuItem[];
}

interface MenuItem {
  name: string;
  description?: string;
  price?: number;
  originalPrice?: string;
  dietaryLabels: DietaryLabel[];
  allergens?: string[];
  isSpecial?: boolean;
  variations?: MenuVariation[];
}
```

### Dietary Label Detection

Automatically detects and categorizes:
- `vegetarian` / `vegan`
- `gluten-free` / `dairy-free` / `nut-free`
- `halal` / `kosher`
- `spicy` / `organic`

### Price Parsing

- Extracts numeric prices from text
- Preserves original price strings
- Handles multiple currencies
- Calculates category and menu averages

## Database Integration

### Menu Creation Workflow

1. Parse OCR results into structured data
2. Create menu record with metadata
3. Create category records with ordering
4. Create item records with dietary info
5. Calculate pricing statistics
6. Log activity for audit trail

### Schema Integration

Works with existing Convex schema:
- `menuImages` - Processing status and OCR results
- `menus` - Generated menu records
- `menuCategories` - Structured categories
- `menuItems` - Individual items with metadata
- `activityLogs` - Processing audit trail

## Environment Configuration

### Required Variables

```bash
# Primary OCR provider
OPENAI_API_KEY=your_openai_api_key_here

# Fallback OCR provider  
GOOGLE_CLOUD_API_KEY=your_google_cloud_vision_api_key_here

# Optional: Advanced Google Cloud features
GOOGLE_APPLICATION_CREDENTIALS=path_to_service_account_json
```

### Optional Configuration

```bash
# Rate limiting
OCR_MAX_RETRIES=3
OCR_BASE_DELAY_MS=1000
OCR_MAX_DELAY_MS=30000
OCR_BACKOFF_MULTIPLIER=2

# Processing batches
OCR_BATCH_SIZE=3
OCR_BATCH_DELAY_MS=2000
OCR_DEFAULT_PROVIDER=openai

# Debug settings
OCR_ENABLE_LOGGING=true
OCR_ENABLE_DEBUG=false
```

## Usage Examples

### Process Single Image

```typescript
const result = await ctx.runAction(api.menuImages.processImage, {
  imageId: "image_id",
  preferredProvider: "openai"
});
```

### Batch Process with Custom Settings

```typescript
const results = await ctx.runAction(api.menuImages.batchProcessImages, {
  imageIds: ["id1", "id2", "id3"],
  batchSize: 2,
  delayMs: 3000,
  preferredProvider: "google-vision"
});
```

### Monitor Queue Status

```typescript
const queue = await ctx.runQuery(api.menuImages.getProcessingQueue, {
  status: "processing"
});
```

### Get Processing Statistics

```typescript
const stats = await ctx.runQuery(api.menuImages.getProcessingStats);
// Returns: total, completed, failed, averageConfidence, etc.
```

## Error Handling

### Common Error Scenarios

1. **API Key Issues**
   - Missing/invalid OpenAI API key
   - Missing/invalid Google Cloud API key
   - Insufficient API quotas

2. **Image Processing Errors**
   - Invalid image format
   - Image too large/small
   - Corrupted image data
   - Network timeouts

3. **Data Extraction Errors**
   - No text detected in image
   - Malformed menu structure
   - Price parsing failures
   - JSON parsing errors

### Error Recovery

- Automatic provider fallback
- Retry with exponential backoff
- Graceful error logging
- User-friendly error messages
- Manual reprocessing options

## Performance Considerations

### Optimization Strategies

1. **Batch Processing**: Process multiple images with controlled concurrency
2. **Provider Selection**: Choose optimal provider based on image type
3. **Caching**: Avoid reprocessing identical images
4. **Rate Limiting**: Respect API limits to avoid throttling

### Monitoring Metrics

- Processing success/failure rates
- Average processing times
- OCR confidence scores
- API usage and costs
- Queue depth and throughput

## Security

### API Key Management

- Store keys in secure environment variables
- Use separate keys for development/production
- Implement key rotation policies
- Monitor API usage for anomalies

### Data Privacy

- Images processed via secure HTTPS
- Temporary file URLs with expiration
- No persistent storage of raw images
- Structured data only stored in database

## Testing

### Test Scenarios

1. **Different Image Formats**: JPG, PNG, PDF
2. **Various Menu Types**: Restaurant, cafe, bar, food truck
3. **Multiple Languages**: English, Spanish, French
4. **Edge Cases**: Blurry images, complex layouts, handwritten text
5. **Error Conditions**: Invalid images, network failures, API errors

### Integration Tests

```typescript
// Example test structure
describe("OCR Processing", () => {
  test("processes restaurant menu image", async () => {
    const result = await processTestImage("restaurant-menu.jpg");
    expect(result.structuredData).toHaveLength(4); // 4 categories
    expect(result.confidence).toBeGreaterThan(0.8);
  });

  test("handles fallback provider", async () => {
    // Mock OpenAI failure, test Google Vision fallback
  });

  test("creates menu records correctly", async () => {
    // Test database integration
  });
});
```

## Deployment

### Production Checklist

- [ ] API keys configured in production environment
- [ ] Rate limits configured for expected volume
- [ ] Monitoring and alerting set up
- [ ] Error tracking implemented
- [ ] Backup OCR provider configured
- [ ] Queue processing monitoring active

### Scaling Considerations

- Horizontal scaling with multiple workers
- Queue depth monitoring and auto-scaling
- API quota management across providers
- Caching layer for repeated requests
- Database query optimization

## Future Enhancements

### Planned Features

1. **PDF Support**: Direct PDF text extraction
2. **Multi-language Detection**: Automatic language detection
3. **Image Preprocessing**: Enhance image quality before OCR
4. **Custom Training**: Fine-tune models for specific restaurant types
5. **Real-time Processing**: WebSocket-based live updates
6. **Confidence Thresholds**: Automatic quality-based routing

### Integration Opportunities

- Receipt parsing for inventory management
- Nutritional information extraction
- Price comparison across competitors
- Menu translation services
- Voice-to-text menu creation