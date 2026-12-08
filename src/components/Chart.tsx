import { formatNumber } from '../logic/format'

export interface ChartPoint { t: number; v: number }

/**
 * Eenvoudige grafiek in SVG: losse punten (bijv. elke weging) als bolletjes
 * en een lijn (bijv. het 7-daags gemiddelde). Optioneel een band (bijv. slaapadvies 7–9 uur) of staven.
 */
export function Chart({ dots = [], line = [], bars = [], band, unit = '', decimals = 1, height = 170, label }: {
  dots?: ChartPoint[]; line?: ChartPoint[]; bars?: ChartPoint[]
  band?: { min: number; max: number }; unit?: string; decimals?: number; height?: number; label: string
}) {
  const all = [...dots, ...line, ...bars]
  if (all.length === 0) return null
  const W = 320, H = height, padL = 8, padR = 44, padT = 12, padB = 22
  const ts = all.map((p) => p.t)
  let t0 = Math.min(...ts), t1 = Math.max(...ts)
  if (t1 === t0) { t0 -= 86_400_000 * 3; t1 += 86_400_000 * 3 }
  const vs = all.map((p) => p.v).concat(band ? [band.min, band.max] : [])
  let lo = bars.length ? 0 : Math.min(...vs), hi = Math.max(...vs)
  const pad = (hi - lo || 1) * 0.15
  if (!bars.length) lo -= pad
  hi += pad
  // Bij staven een halve staafbreedte ruimte aan beide kanten, zodat ze niet over de getallen vallen
  const inset = bars.length ? 12 : 0
  const x = (t: number) => padL + inset + ((t - t0) / (t1 - t0)) * (W - padL - padR - inset * 2)
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB)
  const ticks = [hi - pad * 0.5, (hi + lo) / 2, lo + (bars.length ? 0 : pad * 0.5)]
  const date = (t: number) => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
  const barW = Math.max(4, Math.min(16, ((W - padL - padR - 24) / Math.max(bars.length, 1)) * 0.6))
  const path = line.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label} style={{ display: 'block', overflow: 'visible' }}>
      {band && <rect x={padL} width={W - padL - padR} y={y(band.max)} height={Math.max(0, y(band.min) - y(band.max))} fill="rgba(60,207,122,.12)" rx={6} />}
      {ticks.map((v, i) => (
        <g key={i}>
          <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.08)" strokeDasharray="3 4" />
          <text x={W - padR + 6} y={y(v) + 4} fontSize="10" fill="var(--text-3)">{formatNumber(v, decimals)}{unit}</text>
        </g>
      ))}
      {bars.map((p, i) => <rect key={i} x={x(p.t) - barW / 2} width={barW} y={y(p.v)} height={Math.max(0, y(lo) - y(p.v))} rx={barW / 3}
        fill={band && (p.v < band.min || p.v > band.max) ? 'var(--current)' : 'var(--done)'} opacity={0.85} />)}
      {dots.map((p, i) => <circle key={i} cx={x(p.t)} cy={y(p.v)} r={3} fill="rgba(255,255,255,.35)" />)}
      {line.length > 1 && <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
      {line.length > 0 && <circle cx={x(line[line.length - 1].t)} cy={y(line[line.length - 1].v)} r={5} fill="var(--accent)" stroke="#fff" strokeWidth={2} />}
      <text x={padL} y={H - 4} fontSize="10" fill="var(--text-3)">{date(t0)}</text>
      <text x={W - padR} y={H - 4} fontSize="10" fill="var(--text-3)" textAnchor="end">{date(t1)}</text>
    </svg>
  )
}
