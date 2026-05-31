import { useState, useRef, useCallback, useId } from 'react'

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
const REVERSE = 'https://nominatim.openstreetmap.org/reverse'

async function geocode(query) {
  const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  const data = await res.json()
  if (!data.length) throw new Error(`Address not found: "${query}"`)
  return { label: data[0].display_name, lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
}

async function reverseGeocode(lat, lng) {
  const url = `${REVERSE}?lat=${lat}&lon=${lng}&format=json`
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  const data = await res.json()
  return {
    label: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    lat,
    lng,
  }
}

function useSuggestions() {
  const [items, setItems] = useState([])
  const timer = useRef(null)

  const fetch_ = useCallback((q) => {
    clearTimeout(timer.current)
    if (!q || q.length < 2) { setItems([]); return }
    timer.current = setTimeout(async () => {
      try {
        const url = `${NOMINATIM}?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1&namedetails=1`
        const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
        const data = await res.json()
        setItems(data.map((r) => {
          const placeName = r.namedetails?.name || r.name || ''
          const street = [r.address?.house_number, r.address?.road].filter(Boolean).join(' ')
          const city = r.address?.city || r.address?.town || r.address?.village || r.address?.county || ''
          const state = r.address?.state || ''
          const short = placeName || street || r.display_name.split(',')[0]
          const detail = [street, city, state].filter(Boolean).join(', ')
          return {
            label: r.display_name,
            short,
            detail,
            lat: parseFloat(r.lat),
            lng: parseFloat(r.lon),
          }
        }))
      } catch { setItems([]) }
    }, 300)
  }, [])

  return { items, fetch: fetch_, clear: () => setItems([]) }
}

function AddressInput({ id, label, placeholder, resolved, onResolve, onClear, showUseLocation }) {
  const [text, setText] = useState('')
  const [locating, setLocating] = useState(false)
  const [open, setOpen] = useState(false)
  const { items, fetch: fetchSugg, clear } = useSuggestions()
  const containerRef = useRef(null)
  const listId = `${id}-list`

  const handleChange = (e) => {
    setText(e.target.value)
    onClear()
    fetchSugg(e.target.value)
    setOpen(true)
  }

  const pick = (item) => {
    setText(item.short || item.label.split(',')[0])
    onResolve(item)
    clear()
    setOpen(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); clear() }
  }

  const handleBlur = (e) => {
    // only close if focus left the whole container
    if (!containerRef.current?.contains(e.relatedTarget)) {
      setOpen(false)
    }
  }

  const useLocation = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const result = await reverseGeocode(pos.coords.latitude, pos.coords.longitude)
          const short = result.label.split(',').slice(0, 2).join(',').trim()
          setText(short)
          onResolve(result)
        } catch {
          onResolve({ label: 'Current location', lat: pos.coords.latitude, lng: pos.coords.longitude })
          setText('Current location')
        }
        setLocating(false)
      },
      () => {
        setLocating(false)
        alert('Location access denied. Please type your address.')
      }
    )
  }

  const showResolved = resolved && !open

  return (
    <div ref={containerRef} onBlur={handleBlur} className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-stone-600">
        {label}
      </label>
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <input
            id={id}
            type="text"
            value={text}
            onChange={handleChange}
            onFocus={() => items.length > 0 && setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-autocomplete="list"
            aria-controls={open && items.length ? listId : undefined}
            aria-expanded={open && items.length > 0}
            spellCheck={false}
            autoComplete="off"
            className={`w-full px-4 py-3 rounded-xl border-2 text-stone-800 text-base outline-none transition-colors ${
              showResolved
                ? 'border-green-400 bg-green-50'
                : 'border-stone-300 bg-white focus:border-stone-500'
            }`}
            style={{ minHeight: 52 }}
          />
          {showResolved && (
            <span
              aria-hidden="true"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"
            >
              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          )}
          {text && !showResolved && (
            <button
              type="button"
              onClick={() => { setText(''); onClear(); clear(); setOpen(false) }}
              aria-label={`Clear ${label}`}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-200 text-stone-500 hover:bg-stone-300 flex items-center justify-center text-sm leading-none"
            >
              x
            </button>
          )}
        </div>

        {showUseLocation && navigator.geolocation && (
          <button
            type="button"
            onClick={useLocation}
            disabled={locating}
            aria-label="Use my current location"
            title="Use my current location"
            className="shrink-0 px-3 rounded-xl border-2 border-stone-300 bg-white text-stone-600 hover:bg-stone-50 hover:border-stone-400 disabled:opacity-50 transition-colors font-medium text-sm"
            style={{ minHeight: 52, minWidth: 52 }}
          >
            {locating ? (
              <span className="block w-4 h-4 border-2 border-stone-400 border-t-stone-700 rounded-full animate-spin mx-auto" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>
                <circle cx="12" cy="12" r="8" strokeOpacity="0.3"/>
              </svg>
            )}
          </button>
        )}

        {open && items.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            aria-label={`${label} suggestions`}
            className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden"
            style={{ maxHeight: 240 }}
          >
            {items.map((item, i) => (
              <li
                key={i}
                role="option"
                aria-selected={false}
                onMouseDown={(e) => { e.preventDefault(); pick(item) }}
                className="px-4 py-3 cursor-pointer hover:bg-stone-50 active:bg-stone-100 border-b border-stone-100 last:border-0"
              >
                <div className="font-medium text-stone-800 text-sm truncate">
                  {item.short}
                </div>
                <div className="text-xs text-stone-500 truncate mt-0.5">
                  {item.detail}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default function SearchBar({ onSearch, loading }) {
  const [origin, setOrigin] = useState(null)
  const [dest, setDest] = useState(null)
  const [originText, setOriginText] = useState('')
  const [destText, setDestText] = useState('')
  const [geocoding, setGeocoding] = useState(false)
  const [geoError, setGeoError] = useState(null)
  const fromId = useId()
  const toId = useId()

  // Track raw text separately so we can geocode on submit if no suggestion was picked
  const originRef = useRef('')
  const destRef = useRef('')

  const handleSearch = async () => {
    setGeoError(null)
    let from = origin
    let to = dest

    try {
      setGeocoding(true)
      if (!from && originRef.current.trim()) {
        from = await geocode(originRef.current.trim())
        setOrigin(from)
      }
      if (!to && destRef.current.trim()) {
        to = await geocode(destRef.current.trim())
        setDest(to)
      }

      if (!from) { setGeoError('Please enter a starting address.'); return }
      if (!to)   { setGeoError('Please enter a destination.'); return }

      onSearch(from, to)
    } catch (err) {
      setGeoError(err.message)
    } finally {
      setGeocoding(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  const isReady = (origin || originRef.current.trim()) && (dest || destRef.current.trim())

  return (
    <div className="bg-white border-b border-stone-200 px-4 py-4 shadow-sm">
      <div className="flex flex-col gap-3 max-w-2xl mx-auto">
        <div
          onChange={(e) => {
            const id = e.target.id
            if (id === fromId) { originRef.current = e.target.value; if (origin) setOrigin(null) }
            if (id === toId)   { destRef.current = e.target.value;   if (dest)   setDest(null) }
          }}
          onKeyDown={handleKeyDown}
        >
          <AddressInput
            id={fromId}
            label="From"
            placeholder="Type your starting address"
            resolved={origin}
            onResolve={(r) => { setOrigin(r); originRef.current = r.label }}
            onClear={() => setOrigin(null)}
            showUseLocation
          />
          <div className="my-3">
            <AddressInput
              id={toId}
              label="To"
              placeholder="Type your destination"
              resolved={dest}
              onResolve={(r) => { setDest(r); destRef.current = r.label }}
              onClear={() => setDest(null)}
              showUseLocation={false}
            />
          </div>
        </div>

        {geoError && (
          <p role="alert" className="text-sm text-red-600 font-medium px-1">
            {geoError}
          </p>
        )}

        <button
          onClick={handleSearch}
          disabled={!isReady || loading || geocoding}
          aria-label="Find accessible route"
          className="w-full py-3 rounded-xl font-bold text-white text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ minHeight: 52, backgroundColor: '#c97b5a' }}
        >
          {loading || geocoding ? 'Finding route...' : 'Find Accessible Route'}
        </button>
      </div>
    </div>
  )
}
