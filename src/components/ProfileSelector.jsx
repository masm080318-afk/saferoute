const PROFILES = [
  {
    id: 'wheelchair',
    label: 'Wheelchair',
    desc: 'Avoids missing curb cuts, steep grades, unpaved surfaces',
  },
  {
    id: 'walker',
    label: 'Walker / Rollator',
    desc: 'Avoids grades >8%, prefers paved surfaces',
  },
  {
    id: 'senior',
    label: 'Senior on Foot',
    desc: 'Flags steep curbs, weights benches every 400m',
  },
]

export default function ProfileSelector({ profile, onChange }) {
  return (
    <div
      className="bg-white border-b border-stone-200 px-4 py-2"
      role="group"
      aria-label="Mobility profile"
    >
      <div className="flex gap-2 max-w-3xl mx-auto overflow-x-auto pb-1">
        {PROFILES.map((p) => (
          <button
            key={p.id}
            onClick={() => onChange(p.id)}
            aria-pressed={profile === p.id}
            aria-label={`${p.label}: ${p.desc}`}
            title={p.desc}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border-2 ${
              profile === p.id
                ? 'border-transparent text-white'
                : 'border-stone-300 text-stone-600 bg-white hover:border-stone-400'
            }`}
            style={{
              minHeight: 44,
              backgroundColor: profile === p.id ? '#c97b5a' : undefined,
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
