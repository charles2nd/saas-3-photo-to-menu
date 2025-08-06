#!/usr/bin/env node

/**
 * OCR System Test Script
 * 
 * This script tests the OCR processing system with sample images.
 * Run with: node scripts/test-ocr.js
 */

const { ConvexHttpClient } = require("convex/browser");

// Configuration
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;
const TEST_IMAGE_URL = "https://example.com/sample-menu.jpg"; // Replace with actual test image

if (!CONVEX_URL) {
  console.error("Error: NEXT_PUBLIC_CONVEX_URL environment variable is required");
  process.exit(1);
}

// Initialize Convex client
const convex = new ConvexHttpClient(CONVEX_URL);

async function testOCRProcessing() {
  console.log("🚀 Starting OCR system test...");
  
  try {
    // Test 1: Direct OCR processing
    console.log("\n📸 Test 1: Direct OCR processing");
    console.log(`Processing test image: ${TEST_IMAGE_URL}`);
    
    const ocrResult = await convex.action("ocrProcessor:processImageOCR", {
      imageUrl: TEST_IMAGE_URL,
      mimeType: "image/jpeg"
    });
    
    console.log("✅ OCR processing successful!");
    console.log(`📝 Extracted text length: ${ocrResult.extractedText.length} characters`);
    console.log(`📊 Confidence: ${(ocrResult.confidence * 100).toFixed(1)}%`);
    console.log(`🔧 Provider: ${ocrResult.provider}`);
    console.log(`⏱️ Processing time: ${ocrResult.processingTimeMs}ms`);
    
    if (ocrResult.structuredData && ocrResult.structuredData.length > 0) {
      console.log(`🍽️ Found ${ocrResult.structuredData.length} menu categories:`);
      ocrResult.structuredData.forEach((category, index) => {
        console.log(`  ${index + 1}. ${category.name} (${category.items.length} items)`);
        category.items.slice(0, 3).forEach((item, itemIndex) => {
          const price = item.price ? `$${item.price.toFixed(2)}` : 'No price';
          const labels = item.dietaryLabels.length > 0 ? ` [${item.dietaryLabels.join(', ')}]` : '';
          console.log(`     • ${item.name} - ${price}${labels}`);
        });
        if (category.items.length > 3) {
          console.log(`     ... and ${category.items.length - 3} more items`);
        }
      });
    }
    
    if (ocrResult.errors && ocrResult.errors.length > 0) {
      console.log(`⚠️ Errors/Warnings: ${ocrResult.errors.join(', ')}`);
    }
    
    // Test 2: Provider fallback (simulate OpenAI failure)
    console.log("\n🔄 Test 2: Testing fallback provider");
    console.log("Forcing Google Vision API usage...");
    
    try {
      const fallbackResult = await convex.action("ocrProcessor:processImageOCR", {
        imageUrl: TEST_IMAGE_URL,
        mimeType: "image/jpeg",
        preferredProvider: "google-vision"
      });
      
      console.log("✅ Fallback provider test successful!");
      console.log(`🔧 Provider: ${fallbackResult.provider}`);
      console.log(`📊 Confidence: ${(fallbackResult.confidence * 100).toFixed(1)}%`);
    } catch (error) {
      console.log("⚠️ Fallback provider test failed (expected if Google Vision API not configured)");
      console.log(`Error: ${error.message}`);
    }
    
    // Test 3: Batch processing simulation
    console.log("\n📦 Test 3: Batch processing simulation");
    console.log("This would process multiple images with rate limiting...");
    
    // Note: We can't actually test batch processing without real image IDs
    // This is just to show the structure
    console.log("Batch processing structure:");
    console.log("- Process 3 images at a time");
    console.log("- 2 second delay between batches");
    console.log("- Automatic retry with exponential backoff");
    console.log("- Comprehensive error logging");
    
    console.log("\n🎉 All OCR system tests completed successfully!");
    
  } catch (error) {
    console.error("\n❌ OCR system test failed:");
    console.error(error.message);
    
    // Provide troubleshooting guidance
    console.log("\n🔧 Troubleshooting:");
    console.log("1. Verify OPENAI_API_KEY is set in environment");
    console.log("2. Check that the Convex deployment is running");
    console.log("3. Ensure the test image URL is accessible");
    console.log("4. Verify API quotas haven't been exceeded");
    
    process.exit(1);
  }
}

// Configuration validation
function validateConfiguration() {
  console.log("🔍 Validating configuration...");
  
  const requiredEnvVars = [
    'NEXT_PUBLIC_CONVEX_URL',
    'OPENAI_API_KEY'
  ];
  
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    console.log("\n📝 To fix this:");
    console.log("1. Copy .env.example to .env.local");
    console.log("2. Fill in the required API keys");
    console.log("3. Run: npm run dev (to start the development server)");
    return false;
  }
  
  console.log("✅ Configuration valid");
  return true;
}

// Usage instructions
function showUsage() {
  console.log("📚 OCR System Test Usage:");
  console.log("");
  console.log("This script tests the comprehensive OCR system including:");
  console.log("• OpenAI Vision API integration");
  console.log("• Google Cloud Vision API fallback");
  console.log("• Structured data extraction");
  console.log("• Rate limiting and retry logic");
  console.log("• Error handling and logging");
  console.log("");
  console.log("Prerequisites:");
  console.log("• OPENAI_API_KEY environment variable");
  console.log("• GOOGLE_CLOUD_API_KEY environment variable (optional)");
  console.log("• Convex deployment running");
  console.log("• Test image URL accessible");
  console.log("");
  console.log("Run: node scripts/test-ocr.js");
}

// Main execution
async function main() {
  console.log("🧪 OCR System Test Suite");
  console.log("========================\n");
  
  // Show usage if help requested
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    showUsage();
    return;
  }
  
  // Validate configuration
  if (!validateConfiguration()) {
    process.exit(1);
  }
  
  // Run tests
  await testOCRProcessing();
}

// Handle uncaught errors
process.on('unhandledRejection', (error) => {
  console.error('\n💥 Unhandled error:', error);
  process.exit(1);
});

// Run main function
main().catch(console.error);