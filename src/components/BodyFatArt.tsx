/**
 * Eigen schematische romp-tekening per vetpercentage-niveau (0 = laagst, 5 = hoogst).
 * Bij een lager niveau: smallere taille en duidelijkere buik-lijnen.
 */
export function BodyFatArt({ level }: { level: number }) {
  const waist = 30 + level * 6 // halve breedte van de taille
  const belly = level * 4 // hoe ver de buik naar buiten komt
  const def = Math.max(0, 0.8 - level * 0.2) // zichtbaarheid van de lijnen
  const torso = `M20 18 Q40 8 60 10 L60 10 Q80 8 100 18 L${60 + waist + 8} 40
    Q${60 + waist + belly / 2} 70 ${60 + waist} 96 L${60 - waist} 96
    Q${60 - waist - belly / 2} 70 ${60 - waist - 8} 40 Z`
  return (
    <svg viewBox="0 0 120 104" width="64" height="56" aria-hidden style={{ flexShrink: 0 }}>
      <path d={torso} fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
      <g stroke="#fff" strokeOpacity={def} strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M60 30 V90" />
        <path d="M44 28 Q52 34 60 30 Q68 34 76 28" />
        <path d="M50 52 H70 M49 66 H71 M50 80 H70" />
      </g>
    </svg>
  )
}
