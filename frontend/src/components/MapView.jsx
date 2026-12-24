import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function MapView({ markers = [], height = 320 }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return undefined

    const map = L.map(containerRef.current, { scrollWheelZoom: false })
    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    const validMarkers = (Array.isArray(markers) ? markers : []).filter(
      (m) => typeof m?.lat === 'number' && typeof m?.lng === 'number' && Number.isFinite(m.lat) && Number.isFinite(m.lng)
    )

    if (validMarkers.length === 0) {
      map.setView([24.8607, 67.0011], 11)
    } else {
      const group = L.featureGroup()
      validMarkers.forEach((m) => {
        const marker = L.marker([m.lat, m.lng]).addTo(map)
        const title = m.title || 'Donation'
        const container = document.createElement('div')
        if (m.link) {
          const link = document.createElement('a')
          link.href = m.link
          link.textContent = title
          container.appendChild(link)
        } else {
          container.textContent = title
        }
        marker.bindPopup(container)
        group.addLayer(marker)
      })
      if (validMarkers.length === 1) {
        map.setView([validMarkers[0].lat, validMarkers[0].lng], 14)
      } else {
        map.fitBounds(group.getBounds().pad(0.2))
      }
    }

    // Ensure correct sizing when rendered in dynamic layouts.
    setTimeout(() => {
      map.invalidateSize()
    }, 0)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [markers])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height, borderRadius: 16, overflow: 'hidden', border: '1px solid #d9e5dc' }}
      aria-label="Map showing donation locations"
    />
  )
}

export default MapView
