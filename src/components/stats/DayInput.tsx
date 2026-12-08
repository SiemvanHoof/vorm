import { useEffect, useState } from 'react'
import { parseDecimal } from '../../logic/profile'

/** Klein invulveld (komma of punt mag) dat opslaat zodra je het veld verlaat. */
export function DayInput({ label, unit, value, min, max, onSave }: {
  label: string; unit: string; value: number | undefined; min: number; max: number; onSave: (v: number | undefined) => void
}) {
  const [text, setText] = useState(value === undefined ? '' : String(value).replace('.', ','))
  const [err, setErr] = useState(false)
  useEffect(() => { setText(value === undefined ? '' : String(value).replace('.', ',')) }, [value])
  const save = () => {
    if (text.trim() === '') { setErr(false); onSave(undefined); return }
    const n = parseDecimal(text)
    if (n === null || n < min || n > max) { setErr(true); return }
    setErr(false); onSave(Math.round(n * 10) / 10)
  }
  return (
    <label className="day-input glass" style={err ? { borderColor: 'var(--accent)' } : undefined}>
      <span className="muted small">{label}</span>
      <span className="row" style={{ gap: 6, alignItems: 'baseline' }}>
        <input inputMode="decimal" value={text} placeholder="–" aria-label={label}
          onChange={(e) => setText(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
        <span className="muted small">{unit}</span>
      </span>
      {err && <span className="small" style={{ color: 'var(--accent)' }}>Tussen {min} en {max}</span>}
    </label>
  )
}
