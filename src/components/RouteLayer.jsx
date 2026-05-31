import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'

const COLOR = { green: '#16a34a', yellow: '#d97706', red: '#dc2626', default: '#6b7280' }

export default function RouteLayer({ route, steps }) {
  const map = useMap()

  useEffect(() => {
    if (!route) return

    const layers = []

    if (steps && steps.length > 0) {
      // Color-coded segments by accessibility
      steps.forEach((step) => {
        if (!step.coordinates || step.coordinates.length < 2) return
        const color = COLOR[step.accessibility] || COLOR.default
        const poly = L.polyline(step.coordinates, {
          color,
          weight: 6,
          opacity: 0.85,
          lineJoin: 'round',
        }).addTo(map)
        layers.push(poly)
      })
    } else {
      // Fallback: single yellow line
      const poly = L.polyline(route.coords, {
        color: COLOR.yellow,
        weight: 6,
        opacity: 0.8,
      }).addTo(map)
      layers.push(poly)
    }

    // Fit map to route
    if (route.coords.length > 0) {
      map.fitBounds(L.latLngBounds(route.coords), { padding: [40, 40] })
    }

    return () => layers.forEach((l) => map.removeLayer(l))
  }, [map, route, steps])

  return null
}
