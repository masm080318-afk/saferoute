const MAX_SAVED = 5

export function useSaveRoute(savedRoutes, setSavedRoutes) {
  const save = (name, profile, origin, destination) => {
    const entry = {
      id: `route_${Date.now()}`,
      name,
      profile,
      origin,
      destination,
    }
    setSavedRoutes((prev) => [entry, ...prev].slice(0, MAX_SAVED))
  }
  const remove = (id) => setSavedRoutes((prev) => prev.filter((r) => r.id !== id))
  return { save, remove }
}

export default function SavedRoutes({ routes, onLoad, onDelete, currentOrigin, currentDest, currentProfile, onSave }) {
  const handleSave = () => {
    if (!currentOrigin || !currentDest) return
    const name = prompt('Name this route (e.g. "Home to Pharmacy"):')
    if (!name?.trim()) return
    onSave(name.trim(), currentProfile, currentOrigin, currentDest)
  }

  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-stone-50">
        <h3 className="font-semibold text-stone-700 text-sm">Saved Routes</h3>
        <button
          onClick={handleSave}
          disabled={!currentOrigin || !currentDest}
          className="text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: '#c97b5a', minHeight: 44, minWidth: 44 }}
          aria-label="Save current route"
        >
          + Save
        </button>
      </div>

      {routes.length === 0 ? (
        <p className="px-4 py-4 text-sm text-stone-500 text-center">
          No saved routes yet. Route somewhere and tap "+ Save".
        </p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {routes.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-stone-800 text-sm truncate">{r.name}</p>
                <p className="text-xs text-stone-500 truncate">
                  {r.origin.label?.split(',')[0]} → {r.destination.label?.split(',')[0]}
                </p>
              </div>
              <button
                onClick={() => onLoad(r)}
                aria-label={`Load route: ${r.name}`}
                className="text-sm font-semibold px-3 py-1 rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100"
                style={{ minHeight: 44 }}
              >
                Go
              </button>
              <button
                onClick={() => onDelete(r.id)}
                aria-label={`Delete saved route: ${r.name}`}
                className="text-stone-400 hover:text-red-500 text-lg transition-colors"
                style={{ minHeight: 44, minWidth: 44 }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
