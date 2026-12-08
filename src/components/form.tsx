import { useState, type ReactNode } from 'react'
import { WEEKDAYS, parseDecimal, type Weekday } from '../logic/profile'

export function Options<T extends string | number>({ value, onChange, options }: {
  value: T | null
  onChange: (v: T) => void
  options: { value: T; label: string; desc?: string; disabled?: boolean; icon?: ReactNode }[]
}) {
  return (
    <div className="stack" role="radiogroup">
      {options.map((o) => (
        <button key={String(o.value)} role="radio" aria-checked={value === o.value} disabled={o.disabled}
          className={`option ${value === o.value ? 'on' : ''}`} style={o.disabled ? { opacity: 0.4 } : undefined}
          onClick={() => onChange(o.value)}>
          {o.icon ?? <span className="radio" />}
          <span className="stack" style={{ gap: 2 }}>
            <span style={{ fontWeight: 600 }}>{o.label}</span>
            {o.desc && <span className="muted small">{o.desc}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}

export function MultiChips({ value, onChange, options, exclusive }: {
  value: string[]
  onChange: (v: string[]) => void
  options: string[]
  /** Optie die alle andere uitzet (bijv. 'Geen') */
  exclusive?: string
}) {
  const toggle = (o: string) => {
    if (o === exclusive) return onChange(value.includes(o) ? [] : [o])
    const rest = value.filter((v) => v !== exclusive)
    onChange(rest.includes(o) ? rest.filter((v) => v !== o) : [...rest, o])
  }
  return (
    <div className="chips">
      {options.map((o) => (
        <button key={o} className={`chip chip-btn ${value.includes(o) ? 'on' : ''}`} aria-pressed={value.includes(o)} onClick={() => toggle(o)}>
          {value.includes(o) && '✓ '}{o}
        </button>
      ))}
    </div>
  )
}

export function DayPicker({ value, onChange }: { value: Weekday[]; onChange: (v: Weekday[]) => void }) {
  return (
    <div className="days">
      {WEEKDAYS.map((d, i) => {
        const day = i as Weekday
        const on = value.includes(day)
        return (
          <button key={d} className={`chip chip-btn ${on ? 'on' : ''}`} aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== day) : [...value, day].sort() as Weekday[])}>
            {d}
          </button>
        )
      })}
    </div>
  )
}

/** Groot getal met − / + knoppen. Accepteert komma. */
export function NumberField({ value, onChange, unit, step = 1, min, max, decimals = 0 }: {
  value: number | null
  onChange: (v: number | null) => void
  unit: string
  step?: number
  min: number
  max: number
  decimals?: number
}) {
  const [text, setText] = useState(value === null ? '' : String(value).replace('.', ','))
  const set = (n: number) => {
    const v = Math.min(max, Math.max(min, Math.round(n / step) * step))
    const r = Number(v.toFixed(decimals))
    setText(String(r).replace('.', ','))
    onChange(r)
  }
  return (
    <div className="glass stack" style={{ alignItems: 'center', gap: 6, padding: '24px 16px' }}>
      <div className="row" style={{ width: '100%', gap: 8 }}>
        <button className="icon-btn" style={{ width: 52, height: 52, fontSize: 24 }} aria-label="Minder"
          onClick={() => set((value ?? min) - step)}>−</button>
        <input className="big-input" inputMode={decimals ? 'decimal' : 'numeric'} value={text} placeholder="0"
          aria-label={unit}
          onChange={(e) => { setText(e.target.value); onChange(parseDecimal(e.target.value)) }} />
        <button className="icon-btn" style={{ width: 52, height: 52, fontSize: 24 }} aria-label="Meer"
          onClick={() => set((value ?? min) + step)}>+</button>
      </div>
      <span className="muted">{unit}</span>
    </div>
  )
}

/** Klein − waarde + rijtje voor in een kaart. */
export function Stepper({ label, value, onChange, min, max, step = 1, format = String }: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; format?: (n: number) => string
}) {
  return (
    <div className="row between">
      <span>{label}</span>
      <div className="row" style={{ gap: 10 }}>
        <button className="icon-btn" aria-label={`${label} minder`} onClick={() => onChange(Math.max(min, value - step))}>−</button>
        <span className="head" style={{ minWidth: 56, textAlign: 'center', fontWeight: 750, fontSize: 20 }}>{format(value)}</span>
        <button className="icon-btn" aria-label={`${label} meer`} onClick={() => onChange(Math.min(max, value + step))}>+</button>
      </div>
    </div>
  )
}

/** Chips toevoegen/verwijderen met suggesties. */
export function ChipInput({ value, onChange, suggestions, placeholder }: {
  value: string[]; onChange: (v: string[]) => void; suggestions: string[]; placeholder: string
}) {
  const [text, setText] = useState('')
  const add = (raw: string) => {
    const t = raw.trim().toLowerCase()
    if (t && !value.includes(t)) onChange([...value, t])
    setText('')
  }
  const q = text.trim().toLowerCase()
  const shown = suggestions.filter((s) => !value.includes(s) && (!q || s.includes(q))).slice(0, 12)
  return (
    <div className="stack" style={{ gap: 14 }}>
      <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); add(text) }}>
        <input className="text-input" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary btn-small" type="submit" disabled={!q}>Voeg toe</button>
      </form>
      {value.length > 0 && (
        <div className="chips">
          {value.map((v) => (
            <button key={v} className="chip chip-btn on" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`${v} verwijderen`}>
              {v} <span aria-hidden>✕</span>
            </button>
          ))}
        </div>
      )}
      {shown.length > 0 && (
        <>
          <p className="faint small">Suggesties — tik om toe te voegen</p>
          <div className="chips">
            {shown.map((s) => <button key={s} className="chip chip-btn" onClick={() => add(s)}>+ {s}</button>)}
          </div>
        </>
      )}
    </div>
  )
}

/** Keuze als chips (gecentreerd), met de uitleg van de gekozen optie eronder. */
export function ChipChoice<T extends string>({ value, onChange, options }: {
  value: T | null; onChange: (v: T) => void
  options: { value: T; label: string; desc?: string; disabled?: boolean }[]
}) {
  const sel = options.find((o) => o.value === value)
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="chips" style={{ justifyContent: 'center' }} role="radiogroup">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} disabled={o.disabled}
            className={`chip chip-btn chip-lg${value === o.value ? ' on' : ''}`} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
      {sel?.desc && <p className="glass small" style={{ textAlign: 'center', animation: 'fade-in .25s ease both' }}>{sel.desc}</p>}
      {options.some((o) => o.disabled) && <p className="faint small" style={{ textAlign: 'center' }}>{options.filter((o) => o.disabled).map((o) => `${o.label}: ${o.desc}`).join(' · ')}</p>}
    </div>
  )
}
