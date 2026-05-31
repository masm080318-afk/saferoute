// Tags route segments green / yellow / red based on OSM accessibility features
// profile: 'wheelchair' | 'walker' | 'senior'

const GOOD_SURFACES = new Set(['asphalt', 'paving_stones', 'concrete', 'paved', 'sett', 'cobblestone'])
const BAD_SURFACES = new Set(['gravel', 'dirt', 'grass', 'sand', 'mud', 'earth', 'unpaved', 'ground'])

// Returns distance in meters between two [lat, lng] points
function haversine(a, b) {
  const R = 6371000
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLng = ((b[1] - a[1]) * Math.PI) / 180
  const lat1 = (a[0] * Math.PI) / 180
  const lat2 = (b[0] * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

// Find OSM elements within `radiusM` meters of a coordinate
function elementsNear(elements, coord, radiusM = 50) {
  return elements.filter((el) => {
    if (!el.lat || !el.lon) return false
    return haversine(coord, [el.lat, el.lon]) <= radiusM
  })
}

// Classify a single step's coordinates against Overpass elements
export function classifyStep(stepCoords, overpassElements, profile) {
  if (!stepCoords || stepCoords.length === 0) return 'yellow'

  const midpoint = stepCoords[Math.floor(stepCoords.length / 2)]
  const nearby = elementsNear(overpassElements, midpoint, 60)

  let worst = 'green'

  const escalate = (level) => {
    if (level === 'red') worst = 'red'
    else if (level === 'yellow' && worst !== 'red') worst = 'yellow'
  }

  for (const el of nearby) {
    const tags = el.tags || {}

    // Construction → always red
    if (
      tags.construction ||
      tags.highway === 'construction' ||
      tags.access === 'no' ||
      tags['access:conditional']
    ) {
      escalate('red')
    }

    // Curb cuts
    if (tags.kerb === 'lowered' || tags.kerb === 'flush') {
      // Good for wheelchair
    } else if (tags.kerb === 'raised') {
      escalate(profile === 'wheelchair' ? 'red' : 'yellow')
    }

    // Surface
    if (tags.surface) {
      if (BAD_SURFACES.has(tags.surface)) {
        escalate(profile === 'wheelchair' ? 'red' : 'yellow')
      } else if (!GOOD_SURFACES.has(tags.surface)) {
        escalate('yellow')
      }
    }
  }

  // No OSM data nearby → yellow (data gap)
  if (nearby.length === 0) escalate('yellow')

  return worst
}

// Classify an entire route's steps
export function classifyRoute(steps, overpassElements, profile) {
  return steps.map((step) => ({
    ...step,
    accessibility: classifyStep(step.coordinates || [], overpassElements, profile),
  }))
}

// Build accessibility note for a step given nearby elements
export function accessibilityNote(stepCoords, overpassElements, profile) {
  if (!stepCoords || stepCoords.length === 0) return null

  const midpoint = stepCoords[Math.floor(stepCoords.length / 2)]
  const nearby = elementsNear(overpassElements, midpoint, 80)
  const notes = []

  for (const el of nearby) {
    const tags = el.tags || {}
    if (tags.kerb === 'lowered' || tags.kerb === 'flush') notes.push('Curb cut present')
    if (tags.kerb === 'raised') notes.push('Missing curb cut')
    if (tags.construction || tags.highway === 'construction') notes.push('Construction ahead')
    if (tags.amenity === 'bench') notes.push('Bench nearby')
    if (tags.amenity === 'toilets' && tags.wheelchair === 'yes') notes.push('Accessible restroom nearby')
  }

  return notes.length > 0 ? notes[0] : null
}
