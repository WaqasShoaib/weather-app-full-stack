'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'

interface Props {
  lat: number
  lon: number
  locationName: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LeafletMap = any

export default function MapView({ lat, lon, locationName }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap>(null)
  const markerRef = useRef<LeafletMap>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return

    import('leaflet').then(L => {
      const LeafL = (L.default ?? L) as LeafletMap

      if (!mapRef.current) {
        mapRef.current = LeafL.map(containerRef.current).setView([lat, lon], 11)
        const tiles = LeafL.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(mapRef.current)
        tiles.on('load', () => setReady(true))
      } else {
        mapRef.current.setView([lat, lon], 11)
      }

      if (markerRef.current) {
        markerRef.current.remove()
      }

      const icon = LeafL.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      })

      markerRef.current = LeafL.marker([lat, lon], { icon })
        .addTo(mapRef.current)
        .bindPopup(locationName)
        .openPopup()
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        setReady(false)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon])

  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-hairline pb-3 mb-px">
        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">Location Map</h3>
        <span className="label">OpenStreetMap</span>
      </div>
      <div className="relative w-full h-72 frame border-t-0">
        <div ref={containerRef} className="absolute inset-0 z-0" />
        {!ready && (
          <div className="absolute inset-0 z-10 flex items-center gap-2 justify-center bg-surface">
            <Loader2 className="w-4 h-4 animate-spin text-ink-muted" />
            <span className="label">Loading map</span>
          </div>
        )}
      </div>
    </section>
  )
}
