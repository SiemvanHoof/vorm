import type { Muscle } from '../logic/exercises'

/**
 * Eigen spierkaart: voor- en achteraanzicht van een gestileerd figuur.
 * Primaire spieren fel rood, meehelpende spieren zachter rood, de rest grijs.
 */
type Region = { muscle: Muscle | null; el: 'e' | 'r' | 'p'; a: number[] | string }

// Vooraanzicht, midden op x = 30
const FRONT: Region[] = [
  { muscle: null, el: 'e', a: [30, 11, 6.5, 7.5] }, // hoofd
  { muscle: null, el: 'r', a: [27, 17, 6, 5, 2] }, // nek
  { muscle: 'schouders', el: 'e', a: [17, 26, 5.5, 5] },
  { muscle: 'schouders', el: 'e', a: [43, 26, 5.5, 5] },
  { muscle: 'borst', el: 'p', a: 'M21 24 Q29 22 29.5 25 V34 Q25 37 20 33 Q19 28 21 24 Z' },
  { muscle: 'borst', el: 'p', a: 'M39 24 Q31 22 30.5 25 V34 Q35 37 40 33 Q41 28 39 24 Z' },
  { muscle: 'biceps', el: 'e', a: [14.5, 37, 3.6, 7] },
  { muscle: 'biceps', el: 'e', a: [45.5, 37, 3.6, 7] },
  { muscle: 'onderarmen', el: 'e', a: [12.5, 52, 3.2, 7.5] },
  { muscle: 'onderarmen', el: 'e', a: [47.5, 52, 3.2, 7.5] },
  { muscle: 'buik', el: 'p', a: 'M23.5 36 H36.5 L35.5 58 Q30 61 24.5 58 Z' },
  { muscle: null, el: 'p', a: 'M24 59 Q30 63 36 59 L38 64 H22 Z' }, // heup
  { muscle: 'quads', el: 'p', a: 'M22 64 H29.5 L28.5 86 Q25 89 22.5 86 Q20 75 22 64 Z' },
  { muscle: 'quads', el: 'p', a: 'M38 64 H30.5 L31.5 86 Q35 89 37.5 86 Q40 75 38 64 Z' },
  { muscle: null, el: 'e', a: [25.5, 101, 3.2, 10] }, // scheen
  { muscle: null, el: 'e', a: [34.5, 101, 3.2, 10] },
]
// Achteraanzicht, midden op x = 90
const BACK: Region[] = [
  { muscle: null, el: 'e', a: [90, 11, 6.5, 7.5] },
  { muscle: null, el: 'r', a: [87, 17, 6, 5, 2] },
  { muscle: 'schouders', el: 'e', a: [77, 26, 5.5, 5] },
  { muscle: 'schouders', el: 'e', a: [103, 26, 5.5, 5] },
  { muscle: 'rug', el: 'p', a: 'M81 22 Q90 19 99 22 L101 32 Q97 46 92 50 H88 Q83 46 79 32 Z' },
  { muscle: 'triceps', el: 'e', a: [74.5, 37, 3.6, 7] },
  { muscle: 'triceps', el: 'e', a: [105.5, 37, 3.6, 7] },
  { muscle: 'onderarmen', el: 'e', a: [72.5, 52, 3.2, 7.5] },
  { muscle: 'onderarmen', el: 'e', a: [107.5, 52, 3.2, 7.5] },
  { muscle: null, el: 'p', a: 'M84 51 H96 L97 58 H83 Z' }, // onderrug
  { muscle: 'billen', el: 'e', a: [85.5, 64, 6, 6] },
  { muscle: 'billen', el: 'e', a: [94.5, 64, 6, 6] },
  { muscle: 'hamstrings', el: 'p', a: 'M80.5 69 H89.5 L88.5 88 Q85 90 82 88 Q80 78 80.5 69 Z' },
  { muscle: 'hamstrings', el: 'p', a: 'M99.5 69 H90.5 L91.5 88 Q95 90 98 88 Q100 78 99.5 69 Z' },
  { muscle: 'kuiten', el: 'e', a: [85.5, 100, 3.8, 9.5] },
  { muscle: 'kuiten', el: 'e', a: [94.5, 100, 3.8, 9.5] },
]

export const MAPPED_MUSCLES: Muscle[] = [...new Set([...FRONT, ...BACK].map((r) => r.muscle).filter((m): m is Muscle => !!m))]

const PRIMARY = '#ff7a1a', SECONDARY = '#b8622a', BASE = '#4a4a52', SKIN = '#3a3a40'

export function MuscleMap({ primary, secondary = [], size = 120 }: { primary: Muscle[]; secondary?: Muscle[]; size?: number }) {
  const fill = (m: Muscle | null) => (m === null ? SKIN : primary.includes(m) ? PRIMARY : secondary.includes(m) ? SECONDARY : BASE)
  const draw = (r: Region, i: number) => {
    const f = fill(r.muscle)
    const glow = r.muscle && primary.includes(r.muscle) ? { filter: 'url(#glow)' } : undefined
    if (r.el === 'e') { const [cx, cy, rx, ry] = r.a as number[]; return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={f} style={glow} /> }
    if (r.el === 'r') { const [x, y, w, h, rr] = r.a as number[]; return <rect key={i} x={x} y={y} width={w} height={h} rx={rr} fill={f} /> }
    return <path key={i} d={r.a as string} fill={f} style={glow} />
  }
  return (
    <svg viewBox="4 0 112 116" width={size} height={size * (116 / 112)} aria-hidden>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {FRONT.map(draw)}
      {BACK.map(draw)}
    </svg>
  )
}
