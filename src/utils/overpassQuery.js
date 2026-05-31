// Builds Overpass QL query for accessibility features within a bounding box
// bbox: { south, west, north, east }
export function buildAccessibilityQuery(bbox) {
  const b = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`
  return `
[out:json][timeout:15];
(
  node["amenity"="bench"](${b});
  node["amenity"="toilets"]["wheelchair"="yes"](${b});
  node["kerb"="lowered"](${b});
  node["kerb"="raised"](${b});
  node["kerb"="flush"](${b});
  way["construction"](${b});
  way["highway"]["construction"](${b});
  node["highway"="construction"](${b});
  node["access"="no"]["highway"](${b});
  node["highway"="bus_stop"]["wheelchair"="yes"](${b});
  way["surface"](${b});
  way["sidewalk"](${b});
);
out body;
>;
out skel qt;
  `.trim()
}

// Expand a route bounding box by meters (approximate)
export function expandBbox(coords, bufferMeters = 100) {
  if (!coords || coords.length === 0) return null
  const latDeg = bufferMeters / 111320
  const lngs = coords.map((c) => c[1])
  const lats = coords.map((c) => c[0])
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const lngDeg = bufferMeters / (111320 * Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180))
  return {
    south: minLat - latDeg,
    west: minLng - lngDeg,
    north: maxLat + latDeg,
    east: maxLng + lngDeg,
  }
}

export const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'
