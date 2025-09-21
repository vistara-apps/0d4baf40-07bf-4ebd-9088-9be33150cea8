import { NextRequest, NextResponse } from 'next/server'

// Mock data - in production, this would come from a database
const mockLocations = [
  {
    id: '1',
    name: 'Golden Gate Park',
    latitude: 37.7694,
    longitude: -122.4862,
    type: 'park',
    address: 'Golden Gate Park, San Francisco, CA',
    operatingHours: '6:00 AM - 10:00 PM',
    amenities: [
      { id: 'wifi', name: 'Wi-Fi', icon: '📶' },
      { id: 'seating', name: 'Seating', icon: '🪑' }
    ],
    realTimeData: {
      locationId: '1',
      timestamp: new Date().toISOString(),
      occupancyLevel: 'Quiet',
      noiseLevel: 'Low'
    }
  },
  {
    id: '2',
    name: 'San Francisco Public Library',
    latitude: 37.7793,
    longitude: -122.4192,
    type: 'library',
    address: '100 Larkin St, San Francisco, CA',
    operatingHours: '10:00 AM - 6:00 PM',
    amenities: [
      { id: 'wifi', name: 'Wi-Fi', icon: '📶' },
      { id: 'power', name: 'Power Outlets', icon: '🔌' },
      { id: 'seating', name: 'Seating', icon: '🪑' }
    ],
    realTimeData: {
      locationId: '2',
      timestamp: new Date().toISOString(),
      occupancyLevel: 'Moderate',
      noiseLevel: 'Silent'
    }
  },
  {
    id: '3',
    name: 'Washington Square Park',
    latitude: 37.8008,
    longitude: -122.4098,
    type: 'park',
    address: 'Washington Square, San Francisco, CA',
    operatingHours: '6:00 AM - 10:00 PM',
    amenities: [
      { id: 'seating', name: 'Seating', icon: '🪑' }
    ],
    realTimeData: {
      locationId: '3',
      timestamp: new Date().toISOString(),
      occupancyLevel: 'Busy',
      noiseLevel: 'Noticeable'
    }
  },
  {
    id: '4',
    name: 'Blue Bottle Coffee',
    latitude: 37.7766,
    longitude: -122.4233,
    type: 'cafe',
    address: '315 Linden St, San Francisco, CA',
    operatingHours: '7:00 AM - 6:00 PM',
    amenities: [
      { id: 'wifi', name: 'Wi-Fi', icon: '📶' },
      { id: 'power', name: 'Power Outlets', icon: '🔌' },
      { id: 'seating', name: 'Seating', icon: '🪑' }
    ],
    realTimeData: {
      locationId: '4',
      timestamp: new Date().toISOString(),
      occupancyLevel: 'Moderate',
      noiseLevel: 'Low'
    }
  }
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const type = searchParams.get('type')
  const amenities = searchParams.get('amenities')?.split(',') || []
  const maxDistance = parseFloat(searchParams.get('maxDistance') || '5')

  let filteredLocations = mockLocations

  // Filter by type
  if (type) {
    filteredLocations = filteredLocations.filter(loc => loc.type === type)
  }

  // Filter by amenities
  if (amenities.length > 0) {
    filteredLocations = filteredLocations.filter(loc =>
      amenities.every(amenityId =>
        loc.amenities.some(amenity => amenity.id === amenityId)
      )
    )
  }

  // Filter by distance if coordinates provided
  if (lat && lng) {
    const userLat = parseFloat(lat)
    const userLng = parseFloat(lng)

    filteredLocations = filteredLocations.filter(loc => {
      const distance = getDistance(userLat, userLng, loc.latitude, loc.longitude)
      return distance <= maxDistance
    })
  }

  return NextResponse.json(filteredLocations)
}

// Helper function to calculate distance between two points
function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3959 // Earth's radius in miles
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

