import { useEffect, useRef, useState } from 'react'
import { parseDecimal } from '../logic/profile'

const ITEM = 56
const VISIBLE = 5

/**
 * Draaiwiel: verticaal scrollen, het getal in het midden is gekozen.
 * Op het getal in het kader tikken = zelf typen.
 */
export function WheelPicker({ value, onChange, min, max, unit, label, startAt }: {
  value: number | null; onChange: (v: number) => void; min: number; max: number; unit: string; label: string
  /** Waar het wiel/de liniaal begint zolang er nog niets gekozen is (vult niets in) */
  startAt?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState(0)
  const [text, setText] = useState(value === null ? '' : String(value))
  const typing = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const start = value ?? startAt ?? Math.round((min + max) / 2)

  /** Scrollen door de app zelf (begin, typen, tikken) mag geen waarde invullen. */
  const target = useRef<number | null>(null)
  const scrollToValue = (v: number, smooth = false) => {
    target.current = (v - min) * ITEM
    ref.current?.scrollTo({ top: (v - min) * ITEM, behavior: smooth ? 'smooth' : 'auto' })
  }
  useEffect(() => {
    scrollToValue(start); setTop((start - min) * ITEM)
    return () => window.clearTimeout(timer.current) // geen meting meer na het weggaan
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!typing.current) setText(value === null ? '' : String(value)) }, [value])

  const onScroll = () => {
    const el = ref.current!
    setTop(el.scrollTop)
    window.clearTimeout(timer.current)
    // Staat het wiel op de plek waar de app het zelf heen zette? Dan niets invullen.
    if (target.current !== null && Math.abs(el.scrollTop - target.current) < 1) return
    target.current = null
    timer.current = window.setTimeout(() => {
      if (!el.isConnected) return
      const v = Math.min(max, Math.max(min, min + Math.round(el.scrollTop / ITEM)))
      if (v !== value) onChange(v)
    }, 90)
  }

  return (
    <div className="wheel" style={{ height: ITEM * VISIBLE }}>
      <div ref={ref} className="wheel-scroll" onScroll={onScroll} role="listbox" aria-label={label}>
        <div style={{ height: ITEM * 2 }} />
        {values.map((v, i) => {
          const d = Math.abs(i * ITEM - top) / ITEM
          return (
            <button key={v} type="button" className="wheel-item" role="option" aria-selected={v === value} tabIndex={-1}
              style={{ height: ITEM, opacity: Math.max(0.12, 1 - d * 0.32), transform: `scale(${Math.max(0.7, 1 - d * 0.1)})` }}
              onClick={() => { scrollToValue(v, true); onChange(v) }}>{v}</button>
          )
        })}
        <div style={{ height: ITEM * 2 }} />
      </div>
      <label className="wheel-frame" style={{ top: ITEM * 2 - 6, height: ITEM + 12 }}>
        <input className="big-input" inputMode="numeric" value={text} placeholder="–" aria-label={`${label} (typen)`}
          onFocus={() => { typing.current = true }}
          onChange={(e) => {
            setText(e.target.value)
            const n = parseDecimal(e.target.value)
            if (n !== null && n >= min && n <= max) { onChange(Math.round(n)); scrollToValue(Math.round(n)) }
          }}
          onBlur={() => { typing.current = false; setText(value === null ? '' : String(value)) }} />
        <span className="muted small">{unit}</span>
      </label>
    </div>
  )
}
