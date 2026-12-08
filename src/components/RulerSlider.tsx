import { useEffect, useRef, useState } from 'react'
import { formatNumber } from '../logic/format'
import { parseDecimal } from '../logic/profile'

const GAP = 10 // px per 0,1

/** Liniaal: horizontaal schuiven in stappen van 0,1. Het getal in het kader kun je ook zelf typen. */
export function RulerSlider({ value, onChange, min, max, unit, label, startAt }: {
  value: number | null; onChange: (v: number) => void; min: number; max: number; unit: string; label: string
  /** Waar het wiel/de liniaal begint zolang er nog niets gekozen is (vult niets in) */
  startAt?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [text, setText] = useState(value === null ? '' : formatNumber(value, 1))
  const typing = useRef(false)
  const fromScroll = useRef(false)
  const ticks = Math.round((max - min) * 10)
  const start = value ?? startAt ?? Math.round((min + max) / 2)

  /** Scrollen door de app zelf (begin, typen) mag geen waarde invullen. */
  const target = useRef<number | null>(null)
  const scrollTo = (v: number) => { if (ref.current) { target.current = Math.round((v - min) * 10) * GAP; ref.current.scrollLeft = target.current } }
  useEffect(() => { scrollTo(start) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!typing.current) setText(value === null ? '' : formatNumber(value, 1))
    if (!fromScroll.current && value !== null) scrollTo(value)
    fromScroll.current = false
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    // Staat de liniaal op de plek waar de app hem zelf heen zette? Dan niets invullen.
    if (target.current !== null && Math.abs(el.scrollLeft - target.current) < 1) return
    target.current = null
    const v = Math.min(max, Math.max(min, Math.round(min * 10 + el.scrollLeft / GAP) / 10))
    if (v !== value) { fromScroll.current = true; onChange(v) }
  }

  return (
    <div className="stack" style={{ gap: 18, alignItems: 'center' }}>
      <label className="ruler-value">
        <input className="big-input" inputMode="decimal" value={text} placeholder="–" aria-label={`${label} (typen)`}
          onFocus={() => { typing.current = true }}
          onChange={(e) => {
            setText(e.target.value)
            const n = parseDecimal(e.target.value)
            if (n !== null && n >= min && n <= max) onChange(Math.round(n * 10) / 10)
          }}
          onBlur={() => { typing.current = false; setText(value === null ? '' : formatNumber(value, 1)) }} />
        <span className="muted small">{unit}</span>
      </label>
      <div className="ruler">
        <div ref={ref} className="ruler-scroll" onScroll={onScroll} aria-label={label} role="slider" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value ?? undefined} tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const v = Math.min(max, Math.max(min, Math.round(((value ?? start) + (e.key === 'ArrowRight' ? 0.1 : -0.1)) * 10) / 10)); onChange(v) } }}>
          <div className="ruler-track" style={{ width: ticks * GAP }}>
            {Array.from({ length: ticks + 1 }, (_, i) => {
              const major = i % 10 === 0, half = i % 5 === 0
              return <span key={i} className={`tick${major ? ' major' : half ? ' half' : ''}`} style={{ left: i * GAP }}>{major && <em>{min + i / 10}</em>}</span>
            })}
          </div>
        </div>
        <span className="ruler-needle" aria-hidden />
      </div>
    </div>
  )
}
