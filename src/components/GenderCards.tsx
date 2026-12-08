import type { ReactNode } from 'react'
import type { Sex } from '../logic/profile'

const Male = () => <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="10" cy="14" r="6" /><path d="M14.5 9.5 20 4M15 4h5v5" /></svg>
const Female = () => <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="12" cy="9" r="6" /><path d="M12 15v7M9 19h6" /></svg>

/** Twee grote keuzekaarten met icoon; gekozen = oranje gevuld. */
export function GenderCards({ value, onChange }: { value: Sex | null; onChange: (v: Sex) => void }) {
  const opts: { v: Sex; label: string; icon: ReactNode }[] = [{ v: 'man', label: 'Man', icon: <Male /> }, { v: 'vrouw', label: 'Vrouw', icon: <Female /> }]
  return (
    <div className="stack" style={{ gap: 14, alignItems: 'center' }} role="radiogroup" aria-label="Geslacht">
      {opts.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} className={`gender-card${value === o.v ? ' on' : ''}`} onClick={() => onChange(o.v)}>
          {o.icon}<span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}
