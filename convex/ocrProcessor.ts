import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Types for structured menu data
export interface MenuCategory {
  name: string;
  description?: string;
  items: MenuItem[];
}

export interface MenuItem {
  name: string;
  description?: string;
  price?: number;
  originalPrice?: string;
  dietaryLabels: DietaryLabel[];
  allergens?: string[];
  isSpecial?: boolean;
  variations?: MenuVariation[];
}

export interface MenuVariation {
  name: string;
  priceModifier: number;
  description?: string;
}

export type DietaryLabel = 
  | "vegetarian" 
  | "vegan" 
  | "gluten-free" 
  | "dairy-free" 
  | "nut-free" 
  | "halal" 
  | "kosher"
  | "spicy"
  | "organic";

export interface OCRResult {
  extractedText: string;
  structuredData: MenuCategory[];
  confidence: number;
  processingTimeMs: number;
  provider: "openai" | "google-vision";
  errors?: string[];
}

// Rate limiting configuration
interface RateLimitConfig {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
};

// OpenAI Vision API processor
class OpenAIVisionProcessor {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || "";
    this.baseUrl = "https://api.openai.com/v1";
    
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }
  }

  async processImage(imageUrl: string, retryConfig: RateLimitConfig = DEFAULT_RATE_LIMIT): Promise<OCRResult> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
      try {
        const result = await this.callOpenAIAPI(imageUrl);
        return {
          ...result,
          processingTimeMs: Date.now() - startTime,
          provider: "openai"
        };
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < retryConfig.maxRetries) {
          const delay = Math.min(
            retryConfig.baseDelayMs * Math.pow(retryConfig.backoffMultiplier, attempt),
            retryConfig.maxDelayMs
          );
          
          console.log(`OpenAI API attempt ${attempt + 1} failed, retrying in ${delay}ms:`, error);
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`OpenAI Vision API failed after ${retryConfig.maxRetries + 1} attempts: ${lastError?.message}`);
  }

  private async callOpenAIAPI(imageUrl: string): Promise<Omit<OCRResult, 'processingTimeMs' | 'provider'>> {
    const prompt = `Analyze this menu image and extract all text content, then structure it as a JSON menu. For each menu item, identify:

1. Menu categories/sections
2. Item names and descriptions
3. Prices (extract exact price strings and convert to numbers)
4. Dietary labels (vegetarian, vegan, gluten-free, dairy-free, nut-free, halal, kosher, spicy, organic)
5. Special items or featured dishes
6. Menu variations or sizes
7. Allergen information if mentioned

Return a JSON object with the following structure:
{
  "rawText": "complete extracted text from the image",
  "categories": [
    {
      "name": "category name",
      "description": "optional category description",
      "items": [
        {
          "name": "item name",
          "description": "item description if available",
          "price": numeric_price_or_null,
          "originalPrice": "original price string from menu",
          "dietaryLabels": ["vegetarian", "gluten-free", etc],
          "allergens": ["nuts", "dairy", etc],
          "isSpecial": boolean,
          "variations": [
            {
              "name": "size/variation name",
              "priceModifier": price_difference_number,
              "description": "variation description"
            }
          ]
        }
      ]
    }
  ],
  "confidence": estimated_confidence_0_to_1
}

Be thorough in text extraction and accurate in price parsing. If text is unclear, indicate lower confidence.`;

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 4000,
        temperature: 0.1,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    
    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Invalid response from OpenAI API");
    }

    try {
      const parsedResult = JSON.parse(data.choices[0].message.content);
      
      return {
        extractedText: parsedResult.rawText || "",
        structuredData: parsedResult.categories || [],
        confidence: parsedResult.confidence || 0.8,
        errors: parsedResult.errors || []
      };
    } catch (parseError) {
      throw new Error(`Failed to parse OpenAI response: ${parseError}`);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Google Cloud Vision API processor as fallback
class GoogleVisionProcessor {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_CLOUD_API_KEY || "";
    this.baseUrl = "https://vision.googleapis.com/v1";
    
    if (!this.apiKey) {
      throw new Error("GOOGLE_CLOUD_API_KEY environment variable is required");
    }
  }

  async processImage(imageUrl: string, retryConfig: RateLimitConfig = DEFAULT_RATE_LIMIT): Promise<OCRResult> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
      try {
        const result = await this.callGoogleVisionAPI(imageUrl);
        return {
          ...result,
          processingTimeMs: Date.now() - startTime,
          provider: "google-vision"
        };
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < retryConfig.maxRetries) {
          const delay = Math.min(
            retryConfig.baseDelayMs * Math.pow(retryConfig.backoffMultiplier, attempt),
            retryConfig.maxDelayMs
          );
          
          console.log(`Google Vision API attempt ${attempt + 1} failed, retrying in ${delay}ms:`, error);
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`Google Vision API failed after ${retryConfig.maxRetries + 1} attempts: ${lastError?.message}`);
  }

  private async callGoogleVisionAPI(imageUrl: string): Promise<Omit<OCRResult, 'processingTimeMs' | 'provider'>> {
    const response = await fetch(`${this.baseUrl}/images:annotate?key=${this.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            image: {
              source: {
                imageUri: imageUrl
              }
            },
            features: [
              {
                type: 'TEXT_DETECTION'
              }
            ]
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Google Vision API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    
    if (data.responses?.[0]?.error) {
      throw new Error(`Google Vision API error: ${data.responses[0].error.message}`);
    }

    const textAnnotations = data.responses?.[0]?.textAnnotations;
    if (!textAnnotations || textAnnotations.length === 0) {
      throw new Error("No text detected in image");
    }

    const extractedText = textAnnotations[0].description || "";
    const confidence = this.calculateConfidence(textAnnotations);
    
    // Parse the text into structured data
    const structuredData = this.parseTextToMenuStructure(extractedText);

    return {
      extractedText,
      structuredData,
      confidence,
      errors: []
    };
  }

  private calculateConfidence(textAnnotations: any[]): number {
    if (!textAnnotations || textAnnotations.length <= 1) {
      return 0.5;
    }

    // Calculate average confidence from individual text annotations
    let totalConfidence = 0;
    let count = 0;

    for (let i = 1; i < textAnnotations.length; i++) {
      if (textAnnotations[i].confidence !== undefined) {
        totalConfidence += textAnnotations[i].confidence;
        count++;
      }
    }

    return count > 0 ? totalConfidence / count : 0.8;
  }

  private parseTextToMenuStructure(text: string): MenuCategory[] {
    // Basic text-based menu parsing (fallback implementation)
    const lines = text.split('\n').filter(line => line.trim());
    const categories: MenuCategory[] = [];
    let currentCategory: MenuCategory | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      
      // Check if this line looks like a category header (all caps, no price)
      if (this.looksLikeCategoryHeader(trimmed)) {
        if (currentCategory) {
          categories.push(currentCategory);
        }
        currentCategory = {
          name: trimmed,
          items: []
        };
      } else if (currentCategory && this.looksLikeMenuItem(trimmed)) {
        const item = this.parseMenuItem(trimmed);
        if (item) {
          currentCategory.items.push(item);
        }
      }
    }

    if (currentCategory) {
      categories.push(currentCategory);
    }

    return categories.length > 0 ? categories : [{
      name: "Menu Items",
      items: this.parseAllMenuItems(text)
    }];
  }

  private looksLikeCategoryHeader(text: string): boolean {
    return text.length > 2 && 
           text === text.toUpperCase() && 
           !/\$|€|£|\d+\.\d+/.test(text) &&
           !text.includes('-');
  }

  private looksLikeMenuItem(text: string): boolean {
    return /\$|€|£|\d+\.\d+/.test(text) || text.includes('-');
  }

  private parseMenuItem(text: string): MenuItem | null {
    // Simple parsing logic for menu items
    const priceMatch = text.match(/\$(\d+(?:\.\d{2})?)/);
    const parts = text.split(/\s*-\s*/);
    
    if (parts.length >= 2) {
      const name = parts[0].trim();
      const description = parts.slice(1).join(' - ').replace(/\$\d+(?:\.\d{2})?/, '').trim();
      
      return {
        name,
        description: description || undefined,
        price: priceMatch ? parseFloat(priceMatch[1]) : undefined,
        originalPrice: priceMatch ? priceMatch[0] : undefined,
        dietaryLabels: this.extractDietaryLabels(text),
        variations: []
      };
    }

    return null;
  }

  private parseAllMenuItems(text: string): MenuItem[] {
    const lines = text.split('\n').filter(line => line.trim());
    const items: MenuItem[] = [];

    for (const line of lines) {
      const item = this.parseMenuItem(line.trim());
      if (item) {
        items.push(item);
      }
    }

    return items;
  }

  private extractDietaryLabels(text: string): DietaryLabel[] {
    const labels: DietaryLabel[] = [];
    const lowercaseText = text.toLowerCase();

    if (lowercaseText.includes('vegan')) labels.push('vegan');
    else if (lowercaseText.includes('vegetarian')) labels.push('vegetarian');
    
    if (lowercaseText.includes('gluten-free') || lowercaseText.includes('gf')) labels.push('gluten-free');
    if (lowercaseText.includes('dairy-free') || lowercaseText.includes('df')) labels.push('dairy-free');
    if (lowercaseText.includes('nut-free')) labels.push('nut-free');
    if (lowercaseText.includes('halal')) labels.push('halal');
    if (lowercaseText.includes('kosher')) labels.push('kosher');
    if (lowercaseText.includes('spicy') || lowercaseText.includes('🌶')) labels.push('spicy');
    if (lowercaseText.includes('organic')) labels.push('organic');

    return labels;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// PDF text extraction
async function extractTextFromPDF(pdfBuffer: ArrayBuffer): Promise<string> {
  try {
    // Note: pdf-parse would be imported here
    // const pdfParse = require('pdf-parse');
    // const data = await pdfParse(pdfBuffer);
    // return data.text;
    
    // Placeholder for now - would need actual pdf-parse implementation
    throw new Error("PDF processing not yet implemented - requires pdf-parse package");
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error}`);
  }
}

// Main OCR processing action
export const processImageOCR = action({
  args: {
    imageUrl: v.string(),
    mimeType: v.string(),
    preferredProvider: v.optional(v.union(v.literal("openai"), v.literal("google-vision"))),
    retryConfig: v.optional(v.object({
      maxRetries: v.number(),
      baseDelayMs: v.number(),
      maxDelayMs: v.number(),
      backoffMultiplier: v.number(),
    })),
  },
  handler: async (ctx, args): Promise<OCRResult> => {
    const retryConfig = args.retryConfig || DEFAULT_RATE_LIMIT;
    
    try {
      // Handle PDF files differently
      if (args.mimeType === 'application/pdf') {
        // For PDFs, we'd need to first convert to images or extract text directly
        throw new Error("PDF processing not yet fully implemented");
      }

      // Validate image URL
      if (!args.imageUrl || !args.imageUrl.startsWith('http')) {
        throw new Error("Invalid image URL provided");
      }

      // Try OpenAI first (unless Google Vision is preferred)
      const primaryProvider = args.preferredProvider === "google-vision" ? "google-vision" : "openai";
      const fallbackProvider = primaryProvider === "openai" ? "google-vision" : "openai";

      let result: OCRResult | null = null;
      let primaryError: Error | null = null;

      // Try primary provider
      try {
        if (primaryProvider === "openai") {
          const processor = new OpenAIVisionProcessor();
          result = await processor.processImage(args.imageUrl, retryConfig);
        } else {
          const processor = new GoogleVisionProcessor();
          result = await processor.processImage(args.imageUrl, retryConfig);
        }
      } catch (error) {
        primaryError = error as Error;
        console.log(`Primary provider (${primaryProvider}) failed:`, error);
      }

      // Try fallback provider if primary failed
      if (!result && primaryError) {
        try {
          console.log(`Trying fallback provider: ${fallbackProvider}`);
          
          if (fallbackProvider === "openai") {
            const processor = new OpenAIVisionProcessor();
            result = await processor.processImage(args.imageUrl, retryConfig);
          } else {
            const processor = new GoogleVisionProcessor();
            result = await processor.processImage(args.imageUrl, retryConfig);
          }
          
          // Add note about fallback usage
          result.errors = result.errors || [];
          result.errors.push(`Primary provider (${primaryProvider}) failed, used fallback: ${primaryError.message}`);
        } catch (fallbackError) {
          throw new Error(
            `Both OCR providers failed. Primary (${primaryProvider}): ${primaryError.message}. Fallback (${fallbackProvider}): ${fallbackError}`
          );
        }
      }

      if (!result) {
        throw new Error("No OCR result obtained from any provider");
      }

      // Validate result
      if (!result.extractedText && (!result.structuredData || result.structuredData.length === 0)) {
        throw new Error("No text or structured data extracted from image");
      }

      return result;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown OCR processing error";
      console.error("OCR processing failed:", errorMessage);
      
      throw new Error(`OCR processing failed: ${errorMessage}`);
    }
  },
});

// Processing queue management
export const processImageQueue = action({
  args: {
    imageIds: v.array(v.id("menuImages")),
    batchSize: v.optional(v.number()),
    delayBetweenBatches: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const batchSize = args.batchSize || 3; // Process 3 images at a time
    const delayMs = args.delayBetweenBatches || 2000; // 2 second delay between batches
    const results: Array<{ imageId: string; success: boolean; error?: string }> = [];

    // Process images in batches to respect rate limits
    for (let i = 0; i < args.imageIds.length; i += batchSize) {
      const batch = args.imageIds.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (imageId) => {
        try {
          // Schedule individual image processing
          await ctx.scheduler.runAfter(0, api.menuImages.processImage, { imageId });
          return { imageId, success: true };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          return { imageId, success: false, error: errorMessage };
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      
      for (const result of batchResults) {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({ 
            imageId: 'unknown', 
            success: false, 
            error: result.reason?.message || 'Batch processing failed' 
          });
        }
      }

      // Delay between batches (except for the last batch)
      if (i + batchSize < args.imageIds.length) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return {
      totalProcessed: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    };
  },
});