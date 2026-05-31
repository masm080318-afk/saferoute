import { useState, useCallback } from 'react'
import { buildAccessibilityQuery, expandBbox, OVERPASS_URL } from '../utils/overpassQuery'

export function useOverpass() {
  const [elements, setElements] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchFeatures = useCallback(async (routeCoords) => {
    if (!routeCoords || routeCoords.length === 0) return

    setLoading(true)
    setError(null)

    try {
      const bbox = expandBbox(routeCoords, 120)
      if (!bbox) return

      const query = buildAccessibilityQuery(bbox)
      const res = await fetch(OVERPASS_URL, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })

      if (!res.ok) throw new Error(`Overpass error: ${res.status}`)
      const data = await res.json()
      setElements(data.elements || [])
    } catch (err) {
      setError(err.message)
      setElements([])
    } finally {
      setLoading(false)
    }
  }, [])

  return { elements, loading, error, fetchFeatures }
}
