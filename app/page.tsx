'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { sdk } from '@farcaster/frame-sdk'

// Dynamically import the map component to avoid SSR issues
const MapComponent = dynamic(() => import('../components/MapComponent'), {
  ssr: false,
  loading: () => <div className="w-full h-96 bg-surface rounded-lg flex items-center justify-center">Loading map...</div>
})

interface Location {
  id: string
  name: string
  latitude: number
  longitude: number
  type: string
  address: string
  operatingHours: string
  amenities: Amenity[]
  realTimeData?: RealTimeData
}

interface Amenity {
  id: string
  name: string
  icon: string
}

interface RealTimeData {
  locationId: string
  timestamp: string
  occupancyLevel: 'Quiet' | 'Moderate' | 'Busy'
  noiseLevel: 'Silent' | 'Low' | 'Noticeable'
}

export default function Home() {
  const [isFrame, setIsFrame] = useState(false)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    type: '',
    amenities: [] as string[],
    maxDistance: 5
  })

  useEffect(() => {
    // Initialize Farcaster Frame SDK
    const initFrame = async () => {
      try {
        await sdk.actions.ready()
        setIsFrame(true)

        // Get user location if available
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setUserLocation([position.coords.latitude, position.coords.longitude])
            },
            (error) => {
              console.log('Geolocation error:', error)
              // Default to a popular location (e.g., San Francisco)
              setUserLocation([37.7749, -122.4194])
            }
          )
        }
      } catch (error) {
        console.log('Frame SDK not available, running in browser mode')
        // Default location for development
        setUserLocation([37.7749, -122.4194])
      }
    }

    initFrame()
  }, [])

  useEffect(() => {
    if (userLocation) {
      loadLocations()
    }
  }, [userLocation, filters])

  const loadLocations = async () => {
    if (!userLocation) return

    setLoading(true)
    try {
      const params = new URLSearchParams({
        lat: userLocation[0].toString(),
        lng: userLocation[1].toString(),
        maxDistance: filters.maxDistance.toString()
      })

      if (filters.type) params.append('type', filters.type)
      if (filters.amenities.length > 0) params.append('amenities', filters.amenities.join(','))

      const response = await fetch(`/api/locations?${params}`)
      const data = await response.json()

      // Fetch real-time data for each location
      const locationsWithRealTimeData = await Promise.all(
        data.map(async (location: Location) => {
          try {
            const rtResponse = await fetch(`/api/submit-status?locationId=${location.id}`)
            const rtData = await rtResponse.json()
            return {
              ...location,
              realTimeData: rtData || location.realTimeData
            }
          } catch (error) {
            return location
          }
        })
      )

      setLocations(locationsWithRealTimeData)
    } catch (error) {
      console.error('Error loading locations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location)
  }

  const handleShareStatus = async (locationId: string, occupancy: string, noise: string) => {
    try {
      const response = await fetch('/api/submit-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          locationId,
          occupancy,
          noise,
          farcasterId: isFrame ? 'user-fid' : 'anonymous' // In real app, get from Frame SDK
        })
      })

      if (response.ok) {
        // Refresh locations to show updated data
        await loadLocations()

        // Show success message
        if (isFrame) {
          // Could add a frame action here
        }

        alert('Status shared successfully! Thank you for contributing.')
      } else {
        alert('Failed to share status. Please try again.')
      }
    } catch (error) {
      console.error('Error sharing status:', error)
      alert('Failed to share status. Please try again.')
    }
  }

  const getOccupancyColor = (level?: string) => {
    switch (level) {
      case 'Quiet': return 'text-green-600'
      case 'Moderate': return 'text-yellow-600'
      case 'Busy': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getNoiseColor = (level?: string) => {
    switch (level) {
      case 'Silent': return 'text-green-600'
      case 'Low': return 'text-blue-600'
      case 'Noticeable': return 'text-orange-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-display font-bold text-primary mb-2">SereneSpotter</h1>
        <p className="text-body text-text-secondary">Find your perfect quiet zone, instantly.</p>
      </div>

      {/* Primary Button */}
      <button
        className="w-full bg-primary text-surface py-3 px-6 rounded-lg font-semibold mb-6 hover:bg-opacity-90 transition-colors"
        onClick={() => setShowFilters(!showFilters)}
      >
        Find Quiet Spots
      </button>

      {/* Filters */}
      {showFilters && (
        <div className="bg-surface p-4 rounded-lg shadow-card mb-6">
          <h3 className="text-heading1 font-semibold mb-4">Filters</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Type</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
              >
                <option value="">All Types</option>
                <option value="park">Park</option>
                <option value="library">Library</option>
                <option value="cafe">Cafe</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Amenities</label>
              <div className="space-y-2">
                {[
                  { id: 'wifi', label: '📶 Wi-Fi' },
                  { id: 'power', label: '🔌 Power Outlets' },
                  { id: 'seating', label: '🪑 Seating' }
                ].map(amenity => (
                  <label key={amenity.id} className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2"
                      checked={filters.amenities.includes(amenity.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilters(prev => ({
                            ...prev,
                            amenities: [...prev.amenities, amenity.id]
                          }))
                        } else {
                          setFilters(prev => ({
                            ...prev,
                            amenities: prev.amenities.filter(a => a !== amenity.id)
                          }))
                        }
                      }}
                    />
                    {amenity.label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Max Distance (miles)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={filters.maxDistance}
                onChange={(e) => setFilters(prev => ({ ...prev, maxDistance: parseInt(e.target.value) }))}
                className="w-full"
              />
              <div className="text-center text-sm text-text-secondary mt-1">
                {filters.maxDistance} miles
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="bg-surface rounded-lg shadow-card mb-6 overflow-hidden">
        <div className="h-96">
          {userLocation && !loading && (
            <MapComponent
              center={userLocation}
              locations={locations}
              onLocationSelect={handleLocationSelect}
              userLocation={userLocation}
            />
          )}
          {loading && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-text-secondary">Loading locations...</div>
            </div>
          )}
        </div>
      </div>

      {/* Location Details */}
      {selectedLocation && (
        <div className="bg-surface p-4 rounded-lg shadow-card mb-6">
          <h3 className="text-heading1 font-semibold mb-2">{selectedLocation.name}</h3>
          <p className="text-body text-text-secondary mb-2">{selectedLocation.address}</p>
          <p className="text-sm text-text-secondary mb-2">🕒 {selectedLocation.operatingHours}</p>

          {/* Real-time data */}
          {selectedLocation.realTimeData && (
            <div className="mb-4 p-3 bg-bg rounded-md">
              <p className="text-sm font-medium mb-1">Current Status:</p>
              <div className="flex justify-between text-sm">
                <span>Occupancy: <span className={getOccupancyColor(selectedLocation.realTimeData.occupancyLevel)}>
                  {selectedLocation.realTimeData.occupancyLevel}
                </span></span>
                <span>Noise: <span className={getNoiseColor(selectedLocation.realTimeData.noiseLevel)}>
                  {selectedLocation.realTimeData.noiseLevel}
                </span></span>
              </div>
              <p className="text-xs text-text-secondary mt-1">
                Updated: {new Date(selectedLocation.realTimeData.timestamp).toLocaleTimeString()}
              </p>
            </div>
          )}

          {/* Amenities */}
          <div className="mb-4">
            <p className="text-sm font-medium mb-2">Amenities:</p>
            <div className="flex flex-wrap gap-2">
              {selectedLocation.amenities.map(amenity => (
                <span key={amenity.id} className="text-sm bg-accent bg-opacity-20 px-2 py-1 rounded">
                  {amenity.icon} {amenity.name}
                </span>
              ))}
            </div>
          </div>

          {/* Share Status Button */}
          <button
            className="w-full bg-accent text-surface py-2 px-4 rounded-md font-medium hover:bg-opacity-90 transition-colors"
            onClick={() => {
              // Simple status sharing - in a real app, this would open a modal
              const occupancy = prompt('Current occupancy level? (Quiet/Moderate/Busy)', 'Quiet')
              const noise = prompt('Current noise level? (Silent/Low/Noticeable)', 'Silent')

              if (occupancy && noise) {
                handleShareStatus(selectedLocation.id, occupancy, noise)
              }
            }}
          >
            Share Current Status
          </button>
        </div>
      )}

      {/* Location List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8">
            <div className="text-text-secondary">Finding quiet spots...</div>
          </div>
        ) : locations.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-text-secondary">No locations found. Try adjusting your filters.</div>
          </div>
        ) : (
          locations.map(location => (
            <div
              key={location.id}
              className="bg-surface p-4 rounded-lg shadow-card cursor-pointer hover:shadow-lg transition-all duration-200"
              onClick={() => handleLocationSelect(location)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold">{location.name}</h4>
                  <p className="text-sm text-text-secondary">{location.address}</p>
                  <p className="text-sm text-text-secondary">🕒 {location.operatingHours}</p>
                  <div className="flex gap-2 mt-2">
                    {location.amenities.slice(0, 3).map(amenity => (
                      <span key={amenity.id} className="text-xs">{amenity.icon}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right ml-4">
                  {location.realTimeData && (
                    <div className="text-xs">
                      <div className={`inline-block px-2 py-1 rounded ${
                        location.realTimeData.occupancyLevel === 'Quiet' ? 'bg-green-100 text-green-800' :
                        location.realTimeData.occupancyLevel === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {location.realTimeData.occupancyLevel}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

