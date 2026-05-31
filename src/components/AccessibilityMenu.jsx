import { useState } from 'react'

export default function AccessibilityMenu({ settings, onChange }) {
  const [open, setOpen] = useState(false)

  const update = (key, value) => onChange({ ...settings, [key]: value })

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Accessibility settings"
        title="Accessibility settings"
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-50 transition-colors"
        style={{ minHeight: 44 }}
      >
        Accessibility
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 bg-white border border-stone-200 rounded-xl shadow-xl p-4 z-50 w-72"
          role="dialog"
          aria-label="Accessibility options"
        >
          <h3 className="font-bold text-stone-800 mb-4 text-base">Accessibility Settings</h3>

          {/* Font Size */}
          <fieldset className="mb-4">
            <legend className="text-sm font-semibold text-stone-600 mb-2">Text size</legend>
            <div className="flex gap-2" role="group">
              {['small', 'medium', 'large'].map((size) => (
                <button
                  key={size}
                  onClick={() => update('fontSize', size)}
                  aria-pressed={settings.fontSize === size}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-all capitalize ${
                    settings.fontSize === size
                      ? 'text-white border-transparent'
                      : 'border-stone-300 text-stone-600 bg-white'
                  }`}
                  style={{
                    minHeight: 44,
                    backgroundColor: settings.fontSize === size ? '#c97b5a' : undefined,
                  }}
                >
                  {size === 'small' ? 'A' : size === 'medium' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          </fieldset>

          {/* High Contrast */}
          <div className="flex items-center justify-between mb-4">
            <label htmlFor="contrast-toggle" className="text-sm font-semibold text-stone-700">
              High contrast
            </label>
            <button
              id="contrast-toggle"
              role="switch"
              aria-checked={settings.contrast === 'high'}
              onClick={() => update('contrast', settings.contrast === 'high' ? 'normal' : 'high')}
              className={`relative w-12 h-6 rounded-full transition-colors border-2 ${
                settings.contrast === 'high' ? 'border-transparent' : 'border-stone-300 bg-stone-200'
              }`}
              style={{
                minWidth: 48,
                minHeight: 44,
                backgroundColor: settings.contrast === 'high' ? '#c97b5a' : undefined,
              }}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.contrast === 'high' ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Reduce Motion */}
          <div className="flex items-center justify-between">
            <label htmlFor="motion-toggle" className="text-sm font-semibold text-stone-700">
              Reduce motion
            </label>
            <button
              id="motion-toggle"
              role="switch"
              aria-checked={settings.reduceMotion}
              onClick={() => update('reduceMotion', !settings.reduceMotion)}
              className={`relative w-12 h-6 rounded-full transition-colors border-2 ${
                settings.reduceMotion ? 'border-transparent' : 'border-stone-300 bg-stone-200'
              }`}
              style={{
                minWidth: 48,
                minHeight: 44,
                backgroundColor: settings.reduceMotion ? '#c97b5a' : undefined,
              }}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.reduceMotion ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="mt-4 w-full py-2 rounded-lg bg-stone-100 text-stone-600 text-sm font-semibold"
            style={{ minHeight: 44 }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
