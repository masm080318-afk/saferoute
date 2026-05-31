import { useState, useCallback } from 'react'
import { useOverpass } from './useOverpass'
import { classifyRoute, accessibilityNote } from '../utils/routeClassifier'

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/foot'

export function useRoute(profile) {
  const [route, setRoute] = useState(null)
  const [steps, setSteps] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { elements, fetchFeatures } = useOverpass()

  const fetchRoute = useCallback(
    async (origin, destination) => {
      if (!origin || !destination) return

      setLoading(true)
      setError(null)
      setRoute(null)
      setSteps([])

      try {
        const url = `${OSRM_BASE}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true&annotations=true`
        const res = await fetch(url)
        if (!res.ok) throw new Error(`OSRM error: ${res.status}`)
        const data = await res.json()

        if (data.code !== 'Ok' || !data.routes?.length) {
          throw new Error('No route found between these locations.')
        }

        const osrmRoute = data.routes[0]
        const coords = osrmRoute.geometry.coordinates.map(([lng, lat]) => [lat, lng])

        setRoute({ coords, distance: osrmRoute.distance, duration: osrmRoute.duration })

        // Fetch accessibility overlay
        await fetchFeatures(coords)

        // Build steps from OSRM legs
        const rawSteps = osrmRoute.legs.flatMap((leg) =>
          leg.steps.map((step) => ({
            instruction: step.maneuver?.instruction || formatManeuver(step.maneuver),
            name: step.name || '',
            distance: step.distance,
            coordinates: step.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) || [],
          }))
        )

        setSteps(rawSteps)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [fetchFeatures]
  )

  // Re-classify steps when overpass data arrives
  const classifiedSteps = elements.length > 0 ? classifyRoute(steps, elements, profile) : steps.map((s) => ({ ...s, accessibility: 'yellow' }))

  const stepsWithNotes = classifiedSteps.map((step) => ({
    ...step,
    note: accessibilityNote(step.coordinates, elements, profile),
  }))

  return { route, steps: stepsWithNotes, overpassElements: elements, loading, error, fetchRoute }
}

function formatManeuver(maneuver) {
  if (!maneuver) return 'Continue'
  const type = maneuver.type || ''
  const modifier = maneuver.modifier || ''
  if (type === 'depart') return 'Head ' + modifier
  if (type === 'arrive') return 'Arrive at destination'
  if (type === 'turn') return `Turn ${modifier}`
  if (type === 'continue') return `Continue ${modifier}`
  return `${type} ${modifier}`.trim()
}
