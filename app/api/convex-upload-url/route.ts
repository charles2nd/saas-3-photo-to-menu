import { NextRequest, NextResponse } from 'next/server'
import { ConvexHttpClient } from 'convex/browser'
import { auth } from '@clerk/nextjs/server'

if (!process.env.NEXT_PUBLIC_CONVEX_URL || !process.env.CONVEX_DEPLOY_KEY) {
  throw new Error('Missing Convex environment variables')
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL)

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' }, 
        { status: 401 }
      )
    }

    const { filename, contentType } = await request.json()

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: 'Filename and content type are required' },
        { status: 400 }
      )
    }

    // Generate upload URL for Convex storage
    const uploadUrl = await convex.mutation("_storage:generateUploadUrl")
    
    // The storageId will be available after the upload completes
    // For now, we'll generate a temporary ID that matches Convex's format
    const storageId = `${Date.now()}_${Math.random().toString(36).substring(2)}`

    return NextResponse.json({
      uploadUrl,
      storageId,
      filename,
      contentType
    })

  } catch (error) {
    console.error('Failed to generate upload URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    )
  }
}