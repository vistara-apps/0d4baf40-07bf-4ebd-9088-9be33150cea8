'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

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

interface MapComponentProps {
  center: [number, number]
  locations: Location[]
  onLocationSelect: (location: Location) => void
  userLocation: [number, number]
}

export default function MapComponent({ center, locations, onLocationSelect, userLocation }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return

    // Initialize map
    const map = L.map(mapRef.current).setView(center, 13)

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    leafletMapRef.current = map

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
      }
    }
  }, [center])

  useEffect(() => {
    if (!leafletMapRef.current) return

    // Clear existing markers
    markersRef.current.forEach(marker => {
      leafletMapRef.current!.removeLayer(marker)
    })
    markersRef.current = []

    // Add user location marker
    const userIcon = L.divIcon({
      html: '📍',
      className: 'user-location-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    })

    const userMarker = L.marker(userLocation, { icon: userIcon })
      .addTo(leafletMapRef.current)
      .bindPopup('Your Location')
    markersRef.current.push(userMarker)

    // Add location markers
    locations.forEach(location => {
      const getMarkerColor = (occupancy?: string) => {
        switch (occupancy) {
          case 'Quiet': return '🟢'
          case 'Moderate': return '🟡'
          case 'Busy': return '🔴'
          default: return '⚪'
        }
      }

      const icon = L.divIcon({
        html: `${getMarkerColor(location.realTimeData?.occupancyLevel)} ${location.type === 'park' ? '🌳' : location.type === 'library' ? '📚' : '☕'}`,
        className: 'location-marker',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      })

      const marker = L.marker([location.latitude, location.longitude], { icon })
        .addTo(leafletMapRef.current!)
        .bindPopup(`
          <div class="p-2">
            <h3 class="font-semibold">${location.name}</h3>
            <p class="text-sm text-gray-600">${location.address}</p>
            <p class="text-sm">Occupancy: ${location.realTimeData?.occupancyLevel || 'Unknown'}</p>
            <p class="text-sm">Noise: ${location.realTimeData?.noiseLevel || 'Unknown'}</p>
          </div>
        `)

      marker.on('click', () => {
        onLocationSelect(location)
      })

      markersRef.current.push(marker)
    })

    // Fit map to show all markers if there are locations
    if (locations.length > 0) {
      const bounds = L.latLngBounds(locations.map(loc => [loc.latitude, loc.longitude]))
      leafletMapRef.current.fitBounds(bounds.pad(0.1))
    }
  }, [locations, userLocation, onLocationSelect])

  return (
    <div ref={mapRef} className="w-full h-full rounded-lg">
      <style jsx>{`
        .user-location-marker {
          background: none !important;
          border: none !important;
        }
        .location-marker {
          background: none !important;
          border: none !important;
          font-size: 24px;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .leaflet-popup-content {
          margin: 0;
        }
      `}</style>
    </div>
  )
}

