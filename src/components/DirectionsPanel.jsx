function formatDistance(m) {
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`
  return `${Math.round(m)} m`
}

function formatDuration(s) {
  const min = Math.round(s / 60)
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)}h ${min % 60}min`
}

const BADGE = {
  green: { bg: '#dcfce7', text: '#15803d', label: 'Accessible' },
  yellow: { bg: '#fef9c3', text: '#a16207', label: 'Caution' },
  red: { bg: '#fee2e2', text: '#b91c1c', label: 'Barrier' },
}

const DOT_COLOR = { green: '#16a34a', yellow: '#d97706', red: '#dc2626' }

export default function DirectionsPanel({ route, steps, onReportHazard }) {
  if (!route && !steps?.length) return null

  return (
    <aside
      aria-label="Turn-by-turn directions"
      className="bg-white border-t border-stone-200 overflow-y-auto"
      style={{ maxHeight: '40vh' }}
    >
      {route && (
        <div className="px-4 py-3 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <span className="font-semibold text-stone-700">
            {formatDistance(route.distance)} · {formatDuration(route.duration)}
          </span>
          <div className="flex gap-2 text-xs">
            {['green', 'yellow', 'red'].map((level) => (
              <span
                key={level}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full font-medium"
                style={{ background: BADGE[level].bg, color: BADGE[level].text }}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: DOT_COLOR[level] }}
                />
                {BADGE[level].label}
              </span>
            ))}
          </div>
        </div>
      )}

      <ol className="divide-y divide-stone-100" aria-label="Route steps">
        {steps.map((step, i) => {
          const badge = BADGE[step.accessibility] || BADGE.yellow
          return (
            <li key={i} className="px-4 py-3 flex gap-3 items-start">
              <span
                className="shrink-0 w-6 h-6 rounded-full text-white text-xs flex items-center justify-center font-bold mt-0.5"
                style={{ backgroundColor: '#c97b5a' }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-stone-800">
                  {step.instruction}
                  {step.name && (
                    <span className="text-stone-500 font-normal"> on {step.name}</span>
                  )}
                </p>
                <p className="text-sm text-stone-500 mt-0.5">
                  {formatDistance(step.distance)}
                  {step.note && (
                    <span className="ml-2 font-medium" style={{ color: badge.text }}>
                      · {step.note}
                    </span>
                  )}
                </p>
              </div>
              {step.accessibility && (
                <span
                  className="shrink-0 text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: badge.bg, color: badge.text }}
                  aria-label={`Accessibility: ${badge.label}`}
                >
                  {badge.label}
                </span>
              )}
              <button
                onClick={() => onReportHazard(step)}
                aria-label={`Report hazard at step ${i + 1}`}
                title="Report a problem here"
                className="shrink-0 text-stone-400 hover:text-red-500 transition-colors text-sm font-medium"
                style={{ minWidth: 44, minHeight: 44 }}
              >
                Flag
              </button>
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
