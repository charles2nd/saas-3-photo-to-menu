import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../../../../convex/_generated/api'

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { deploymentId } = body

    if (!deploymentId) {
      return NextResponse.json(
        { error: 'Deployment ID is required' },
        { status: 400 }
      )
    }

    // Cancel deployment
    const result = await convex.mutation(api.deployment.cancelDeployment, {
      deploymentId,
    })

    return NextResponse.json({
      success: true,
      deploymentId: result,
    })

  } catch (error) {
    console.error('Cancel deployment error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}