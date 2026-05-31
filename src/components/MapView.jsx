import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import RouteLayer from './RouteLayer'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function makeIcon(abbr, color = '#c97b5a') {
  return L.divIcon({
    html: `<div style="
      background:${color};
      width:32px;height:32px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);display:flex;align-items:center;
      justify-content:center;border:2px solid white;
      box-shadow:0 2px 4px rgba(0,0,0,0.3)
    "><span style="transform:rotate(45deg);font-size:10px;font-weight:700;color:white;font-family:system-ui">${abbr}</span></div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -36],
  })
}

const PIN_CONFIG = {
  bench:       { abbr: 'B',   color: '#16a34a', label: 'Bench' },
  toilets:     { abbr: 'WC',  color: '#2563eb', label: 'Accessible Restroom' },
  kerb_lowered:{ abbr: 'CC',  color: '#16a34a', label: 'Curb Cut Present' },
  kerb_raised: { abbr: '!',   color: '#d97706', label: 'Missing Curb Cut' },
  construction:{ abbr: '!',   color: '#dc2626', label: 'Construction / Blockage' },
  bus_stop:    { abbr: 'BUS', color: '#7c3aed', label: 'Accessible Transit Stop' },
}

function getPinType(el) {
  const tags = el.tags || {}
  if (tags.amenity === 'bench') return 'bench'
  if (tags.amenity === 'toilets' && tags.wheelchair === 'yes') return 'toilets'
  if (tags.kerb === 'lowered' || tags.kerb === 'flush') return 'kerb_lowered'
  if (tags.kerb === 'raised') return 'kerb_raised'
  if (tags.construction || tags.highway === 'construction') return 'construction'
  if (tags.highway === 'bus_stop' && tags.wheelchair === 'yes') return 'bus_stop'
  return null
}

function AccessibilityPins({ elements }) {
  return elements
    .filter((el) => el.lat && el.lon)
    .map((el) => {
      const type = getPinType(el)
      if (!type) return null
      const cfg = PIN_CONFIG[type]
      return (
        <Marker
          key={el.id}
          position={[el.lat, el.lon]}
          icon={makeIcon(cfg.abbr, cfg.color)}
          aria-label={cfg.label}
        >
          <Popup>
            <strong>{cfg.label}</strong>
            {el.tags?.name && <><br />{el.tags.name}</>}
          </Popup>
        </Marker>
      )
    })
    .filter(Boolean)
}

function LocationController({ origin, destination }) {
  const map = useMap()
  const located = useRef(false)

  useEffect(() => {
    if (origin && destination) return
    if (located.current) return
    located.current = true

    map.locate({ setView: true, maxZoom: 15 })
    map.on('locationerror', () => {
      map.setView([39.8283, -98.5795], 4)
    })
  }, [map, origin, destination])

  return null
}

function OriginDestMarkers({ origin, destination }) {
  if (!origin && !destination) return null
  return (
    <>
      {origin && (
        <Marker position={[origin.lat, origin.lng]} icon={makeIcon('A', '#16a34a')} aria-label="Starting point">
          <Popup><strong>Start</strong><br />{origin.label}</Popup>
        </Marker>
      )}
      {destination && (
        <Marker position={[destination.lat, destination.lng]} icon={makeIcon('B', '#c97b5a')} aria-label="Destination">
          <Popup><strong>Destination</strong><br />{destination.label}</Popup>
        </Marker>
      )}
    </>
  )
}

export default function MapView({ route, steps, overpassElements, origin, destination }) {
  return (
    <MapContainer
      center={[37.7749, -122.4194]}
      zoom={12}
      style={{ width: '100%', height: '100%' }}
      aria-label="Accessible route map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationController origin={origin} destination={destination} />
      <OriginDestMarkers origin={origin} destination={destination} />
      {route && <RouteLayer route={route} steps={steps} />}
      {overpassElements && <AccessibilityPins elements={overpassElements} />}
    </MapContainer>
  )
}
