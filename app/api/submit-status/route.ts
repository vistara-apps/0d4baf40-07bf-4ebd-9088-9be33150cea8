import { NextRequest, NextResponse } from 'next/server'

// In-memory storage for real-time data - in production, use a database
let realTimeData: Record<string, any> = {}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { locationId, occupancy, noise, farcasterId } = body

    if (!locationId || !occupancy || !noise) {
      return NextResponse.json(
        { error: 'Missing required fields: locationId, occupancy, noise' },
        { status: 400 }
      )
    }

    // Validate occupancy levels
    const validOccupancy = ['Quiet', 'Moderate', 'Busy']
    if (!validOccupancy.includes(occupancy)) {
      return NextResponse.json(
        { error: 'Invalid occupancy level. Must be: Quiet, Moderate, or Busy' },
        { status: 400 }
      )
    }

    // Validate noise levels
    const validNoise = ['Silent', 'Low', 'Noticeable']
    if (!validNoise.includes(noise)) {
      return NextResponse.json(
        { error: 'Invalid noise level. Must be: Silent, Low, or Noticeable' },
        { status: 400 }
      )
    }

    // Store the real-time data
    realTimeData[locationId] = {
      locationId,
      timestamp: new Date().toISOString(),
      occupancyLevel: occupancy,
      noiseLevel: noise,
      submittedBy: farcasterId || 'anonymous'
    }

    // In a real app, you might want to:
    // 1. Store in database
    // 2. Send notifications to users waiting for this location
    // 3. Update aggregated statistics
    // 4. Award points/badges to the contributor

    return NextResponse.json({
      success: true,
      message: 'Status submitted successfully',
      data: realTimeData[locationId]
    })
  } catch (error) {
    console.error('Error submitting status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const locationId = searchParams.get('locationId')

  if (locationId) {
    return NextResponse.json(realTimeData[locationId] || null)
  }

  return NextResponse.json(realTimeData)
}

