/** Eigen abstracte hero-illustratie: halterstang met gloed. Geen foto's van echte personen. */
export function HeroArt() {
  return (
    <svg viewBox="0 0 390 360" width="100%" style={{ display: 'block' }} aria-hidden>
      <defs>
        <radialGradient id="h-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#FF7A1A" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#7A3208" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0E0C0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="h-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A3A40" />
          <stop offset="1" stopColor="#141416" />
        </linearGradient>
        <linearGradient id="h-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5F3F3" />
          <stop offset="1" stopColor="#9A9A9F" />
        </linearGradient>
      </defs>
      <rect width="390" height="360" fill="url(#h-glow)" style={{ animation: 'glow 5s ease-in-out infinite' }} />
      {[150, 110, 72].map((r, i) => (
        <circle key={r} cx="195" cy="165" r={r} fill="none" stroke="#fff" strokeOpacity={0.05 + i * 0.03} />
      ))}
      <g transform="rotate(-12 195 175)">
        <rect x="30" y="170" width="330" height="10" rx="5" fill="url(#h-bar)" />
        {[0, 1].map((side) => {
          const x = side === 0 ? 62 : 300
          return (
            <g key={side}>
              <rect x={x} y="110" width="28" height="130" rx="8" fill="url(#h-plate)" stroke="#fff" strokeOpacity="0.14" />
              <rect x={side === 0 ? x + 30 : x - 22} y="128" width="20" height="94" rx="6" fill="url(#h-plate)" stroke="#fff" strokeOpacity="0.12" />
            </g>
          )
        })}
      </g>
    </svg>
  )
}
