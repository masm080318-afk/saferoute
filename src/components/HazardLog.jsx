import { exportReportsCsv } from '../utils/exportCsv'

const TYPE_LABELS = {
  construction: 'Construction',
  missing_curb_cut: 'Missing curb cut',
  broken_sidewalk: 'Broken sidewalk',
  other: 'Other',
}

export default function HazardLog({ reports, onClear }) {
  if (!reports.length) return null

  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-stone-50">
        <h3 className="font-semibold text-stone-700 text-sm">
          Hazard Reports ({reports.length})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => exportReportsCsv(reports)}
            className="text-sm font-semibold"
            style={{ color: '#c97b5a', minHeight: 44 }}
            aria-label="Export hazard reports as CSV"
          >
            Export CSV
          </button>
          <button
            onClick={onClear}
            className="text-sm text-stone-500 hover:text-red-500"
            style={{ minHeight: 44 }}
            aria-label="Clear all hazard reports"
          >
            Clear
          </button>
        </div>
      </div>
      <ul className="divide-y divide-stone-100 max-h-48 overflow-y-auto">
        {reports.map((r) => (
          <li key={r.id} className="px-4 py-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-stone-800 text-sm">{TYPE_LABELS[r.type] || r.type}</p>
                {r.description && (
                  <p className="text-xs text-stone-500 mt-0.5">{r.description}</p>
                )}
                <p className="text-xs text-stone-400 mt-0.5">
                  {new Date(r.timestamp).toLocaleString()}
                  {r.lat && r.lng && ` · ${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}`}
                </p>
              </div>
              {r.photo && (
                <img src={r.photo} alt="Hazard" className="w-12 h-12 rounded-lg object-cover shrink-0" />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
