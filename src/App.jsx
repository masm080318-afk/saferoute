import { useState, useEffect } from 'react'
import SearchBar from './components/SearchBar'
import ProfileSelector from './components/ProfileSelector'
import MapView from './components/MapView'
import DirectionsPanel from './components/DirectionsPanel'
import HazardReport from './components/HazardReport'
import HazardLog from './components/HazardLog'
import SavedRoutes, { useSaveRoute } from './components/SavedRoutes'
import AccessibilityMenu from './components/AccessibilityMenu'
import { useRoute } from './hooks/useRoute'
import { useLocalStorage } from './hooks/useLocalStorage'

const DEFAULT_SETTINGS = { fontSize: 'medium', contrast: 'normal', reduceMotion: false }

const LEGEND = [
  { color: '#16a34a', desc: 'Fully accessible' },
  { color: '#d97706', desc: 'Caution / data gap' },
  { color: '#dc2626', desc: 'Known barrier' },
  { color: '#6b7280', desc: 'Bench' },
  { color: '#2563eb', desc: 'Accessible restroom' },
  { color: '#16a34a', desc: 'Curb cut present' },
  { color: '#d97706', desc: 'Missing curb cut' },
  { color: '#dc2626', desc: 'Construction' },
  { color: '#7c3aed', desc: 'Accessible transit stop' },
]

export default function App() {
  const [profile, setProfile] = useLocalStorage('saferoute-profile', 'wheelchair')
  const [settings, setSettings] = useLocalStorage('saferoute-settings', DEFAULT_SETTINGS)
  const [hazardReports, setHazardReports] = useLocalStorage('saferoute-hazards', [])
  const [savedRoutes, setSavedRoutes] = useLocalStorage('saferoute-routes', [])

  const [origin, setOrigin] = useState(null)
  const [destination, setDestination] = useState(null)
  const [showHazardForm, setShowHazardForm] = useState(false)
  const [prefillStep, setPrefillStep] = useState(null)
  const [showSidebar, setShowSidebar] = useState(false)

  const { route, steps, overpassElements, loading, error, fetchRoute } = useRoute(profile)
  const { save: saveRoute, remove: removeRoute } = useSaveRoute(savedRoutes, setSavedRoutes)

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-font-size', settings.fontSize)
    root.setAttribute('data-contrast', settings.contrast)
    root.setAttribute('data-reduce-motion', String(settings.reduceMotion))
  }, [settings])

  const handleSearch = (from, to) => {
    setOrigin(from)
    setDestination(to)
    fetchRoute(from, to)
  }

  const handleLoadRoute = (saved) => {
    setOrigin(saved.origin)
    setDestination(saved.destination)
    setProfile(saved.profile)
    fetchRoute(saved.origin, saved.destination)
    setShowSidebar(false)
  }

  const handleReportHazard = (step = null) => {
    setPrefillStep(step)
    setShowHazardForm(true)
  }

  const handleSaveReport = (report) => {
    setHazardReports((prev) => [report, ...prev])
  }

  return (
    <div className="flex flex-col h-full" style={{ height: '100dvh' }}>
      <header className="bg-white border-b border-stone-200 px-4 py-2 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: '#c97b5a' }}
          >
            SR
          </div>
          <div>
            <h1 className="text-lg font-bold text-stone-800 leading-tight">SafeRoute</h1>
            <p className="text-xs text-stone-500 leading-tight hidden sm:block">
              Navigate confidently. Every step, accessible.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleReportHazard(null)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg border-2 border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
            style={{ minHeight: 44 }}
            aria-label="Report a hazard"
          >
            Report
          </button>
          <AccessibilityMenu settings={settings} onChange={setSettings} />
          <button
            onClick={() => setShowSidebar((v) => !v)}
            aria-expanded={showSidebar}
            aria-label="Open saved routes and hazard log"
            className="px-3 py-2 rounded-lg border border-stone-300 text-stone-600 text-sm font-semibold hover:bg-stone-50"
            style={{ minHeight: 44 }}
          >
            Menu
          </button>
        </div>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />
      <ProfileSelector profile={profile} onChange={setProfile} />

      {error && (
        <div role="alert" className="bg-red-50 border-b border-red-200 px-4 py-2 text-sm text-red-700">
          Error: {error}
        </div>
      )}

      {loading && (
        <div role="status" aria-live="polite" className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-700">
          Finding accessible route...
        </div>
      )}

      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0">
            <MapView
              route={route}
              steps={steps}
              overpassElements={overpassElements}
              origin={origin}
              destination={destination}
            />
          </div>

          <DirectionsPanel
            route={route}
            steps={steps}
            onReportHazard={handleReportHazard}
          />
        </main>

        {showSidebar && (
          <aside
            className="absolute right-0 top-0 bottom-0 w-80 bg-stone-50 border-l border-stone-200 overflow-y-auto z-10 p-4 space-y-4 shadow-xl"
            aria-label="Saved routes and hazard log"
          >
            <button
              onClick={() => setShowSidebar(false)}
              className="w-full py-2 rounded-lg bg-stone-200 text-stone-600 text-sm font-semibold"
              style={{ minHeight: 44 }}
            >
              Close
            </button>

            <SavedRoutes
              routes={savedRoutes}
              onLoad={handleLoadRoute}
              onDelete={removeRoute}
              currentOrigin={origin}
              currentDest={destination}
              currentProfile={profile}
              onSave={saveRoute}
            />

            <HazardLog
              reports={hazardReports}
              onClear={() => setHazardReports([])}
            />

            <div className="bg-white rounded-xl border border-stone-200 p-4">
              <h3 className="font-semibold text-stone-700 text-sm mb-3">Map Legend</h3>
              <dl className="space-y-2 text-sm">
                {LEGEND.map(({ color, desc }) => (
                  <div key={desc} className="flex gap-2 items-center">
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <dd className="text-stone-600">{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        )}
      </div>

      {showHazardForm && (
        <HazardReport
          prefillStep={prefillStep}
          onClose={() => setShowHazardForm(false)}
          onSave={handleSaveReport}
        />
      )}
    </div>
  )
}
