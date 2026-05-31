import { useState } from 'react'

const TYPES = [
  { value: 'construction', label: 'Construction blocking path' },
  { value: 'missing_curb_cut', label: 'Missing curb cut' },
  { value: 'broken_sidewalk', label: 'Broken sidewalk' },
  { value: 'other', label: 'Other hazard' },
]

export default function HazardReport({ prefillStep, onClose, onSave }) {
  const [type, setType] = useState('construction')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState(null)
  const [useGps, setUseGps] = useState(true)
  const [manualLat, setManualLat] = useState(prefillStep?.coordinates?.[0]?.[0] || '')
  const [manualLng, setManualLng] = useState(prefillStep?.coordinates?.[0]?.[1] || '')

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const getCoords = () =>
      new Promise((resolve) => {
        if (!useGps) {
          resolve({ lat: parseFloat(manualLat) || null, lng: parseFloat(manualLng) || null })
          return
        }
        navigator.geolocation?.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          () => resolve({ lat: parseFloat(manualLat) || null, lng: parseFloat(manualLng) || null })
        ) ?? resolve({ lat: null, lng: null })
      })

    getCoords().then(({ lat, lng }) => {
      onSave({
        id: `hr_${Date.now()}`,
        type,
        description,
        lat,
        lng,
        photo: photo || null,
        timestamp: new Date().toISOString(),
        resolved: false,
      })
      onClose()
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hazard-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <h2 id="hazard-dialog-title" className="font-bold text-lg text-stone-800">
            Report a Problem
          </h2>
          <button
            onClick={onClose}
            aria-label="Close report form"
            className="text-stone-500 hover:text-stone-700 text-2xl leading-none"
            style={{ minWidth: 44, minHeight: 44 }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          <fieldset>
            <legend className="text-sm font-semibold text-stone-600 mb-2">Hazard type</legend>
            <div className="space-y-2">
              {TYPES.map((t) => (
                <label key={t.value} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="hazard-type"
                    value={t.value}
                    checked={type === t.value}
                    onChange={() => setType(t.value)}
                    className="w-4 h-4 accent-terracotta"
                    style={{ accentColor: '#c97b5a' }}
                  />
                  <span className="text-stone-700">{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="hazard-desc" className="block text-sm font-semibold text-stone-600 mb-1">
              Description (optional)
            </label>
            <textarea
              id="hazard-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="E.g. Sidewalk completely blocked by scaffolding…"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-800 text-sm resize-none outline-none focus:border-stone-500"
            />
          </div>

          <div>
            <label htmlFor="hazard-photo" className="block text-sm font-semibold text-stone-600 mb-1">
              Photo (optional)
            </label>
            <input
              id="hazard-photo"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="text-sm text-stone-600 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-stone-100 file:text-stone-700 file:cursor-pointer"
            />
            {photo && (
              <img src={photo} alt="Hazard preview" className="mt-2 rounded-lg max-h-32 object-cover" />
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-stone-700">
              <input
                type="checkbox"
                checked={useGps}
                onChange={(e) => setUseGps(e.target.checked)}
                className="w-4 h-4"
                style={{ accentColor: '#c97b5a' }}
              />
              Use my current GPS location
            </label>
            {!useGps && (
              <div className="flex gap-2 mt-2">
                <input
                  type="number"
                  step="any"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  placeholder="Latitude"
                  className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm outline-none focus:border-stone-500"
                />
                <input
                  type="number"
                  step="any"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  placeholder="Longitude"
                  className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm outline-none focus:border-stone-500"
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border-2 border-stone-300 text-stone-600 font-semibold"
              style={{ minHeight: 44 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg text-white font-semibold"
              style={{ minHeight: 44, backgroundColor: '#c97b5a' }}
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
