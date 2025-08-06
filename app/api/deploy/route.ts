import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../../../convex/_generated/api'

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { websiteId, provider, customDomain, trigger } = body

    if (!websiteId || !provider) {
      return NextResponse.json(
        { error: 'Website ID and provider are required' },
        { status: 400 }
      )
    }

    // Validate provider
    if (!['vercel', 'subdomain', 'static_export'].includes(provider)) {
      return NextResponse.json(
        { error: 'Invalid deployment provider' },
        { status: 400 }
      )
    }

    // Start deployment via Convex action
    const result = await convex.action(api.deployment.startDeployment, {
      websiteId,
      provider,
      customDomain,
      trigger: trigger || 'manual',
    })

    return NextResponse.json({
      success: true,
      deployment: result,
    })

  } catch (error) {
    console.error('Deployment API error:', error)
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

    // Get deployment status
    const status = await convex.query(api.deployment.getDeploymentStatus, {
      websiteId,
    })

    return NextResponse.json(status)

  } catch (error) {
    console.error('Get deployment status error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}