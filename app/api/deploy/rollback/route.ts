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
    const { websiteId, targetDeploymentId } = body

    if (!websiteId || !targetDeploymentId) {
      return NextResponse.json(
        { error: 'Website ID and target deployment ID are required' },
        { status: 400 }
      )
    }

    // Execute rollback
    const result = await convex.action(api.deployment.rollbackDeployment, {
      websiteId,
      targetDeploymentId,
    })

    return NextResponse.json({
      success: true,
      rollback: result,
    })

  } catch (error) {
    console.error('Rollback deployment error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}