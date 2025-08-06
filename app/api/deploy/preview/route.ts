import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../../../../convex/_generated/api'
import { generateStaticSite, calculateSiteMetrics } from '../../../../lib/site-generator'

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { websiteId } = body

    if (!websiteId) {
      return NextResponse.json(
        { error: 'Website ID is required' },
        { status: 400 }
      )
    }

    // Get website with full details
    const website = await convex.query(api.websites.getWebsite, {
      websiteId,
    })

    if (!website) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      )
    }

    // Generate static site for preview
    const generatedSite = await generateStaticSite({
      website,
      baseUrl: `https://preview.yoursaas.com/${website.slug}`,
      enableAnalytics: false,
      minify: false,
      generateSitemap: true,
    })

    // Calculate site metrics
    const metrics = calculateSiteMetrics(generatedSite)

    // In a real implementation, you would:
    // 1. Store the generated files in a temporary preview location
    // 2. Return a preview URL
    // For now, we'll return the metrics and a mock preview URL

    const previewUrl = `https://preview.yoursaas.com/${website.slug}?v=${Date.now()}`

    return NextResponse.json({
      success: true,
      preview: {
        url: previewUrl,
        metrics,
        files: Object.keys(generatedSite.files),
        buildTime: generatedSite.metadata.buildTime,
      },
    })

  } catch (error) {
    console.error('Generate preview error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const websiteId = searchParams.get('websiteId')

    if (!websiteId) {
      return NextResponse.json(
        { error: 'Website ID is required' },
        { status: 400 }
      )
    }

    // Get existing preview status/URL
    const website = await convex.query(api.websites.getWebsite, {
      websiteId,
    })

    if (!website) {
      return NextResponse.json(
        { error: 'Website not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      previewUrl: website.deployment.previewUrl,
      hasPreview: !!website.deployment.previewUrl,
    })

  } catch (error) {
    console.error('Get preview error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}