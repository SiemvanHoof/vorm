import { useState } from 'react'
import type { Measurement } from '../../db'
import { formatNumber } from '../../logic/format'
import { isoDay } from '../../logic/stats'
import { Sheet } from '../Sheet'
import { DayInput } from './DayInput'

const FIELDS = [
  { key: 'waist', label: 'Taille', help: 'ter hoogte van je navel' },
  { key: 'chest', label: 'Borst', help: 'over je tepels' },
  { key: 'arm', label: 'Arm', help: 'dikste punt, ontspannen' },
  { key: 'thigh', label: 'Bovenbeen', help: 'dikste punt' },
  { key: 'hips', label: 'Heupen', help: 'breedste punt van je billen' },
] as const

/** Omtrekmetingen: laatste meting en verschil met de eerste. */
export function MeasureCard({ measurements, onSave }: { measurements: Measurement[]; onSave: (m: Measurement) => void }) {
  const [open, setOpen] = useState(false)
  const today = isoDay(Date.now())
  const [draft, setDraft] = useState<Measurement>({ date: today })
  const first = measurements[0], last = measurements[measurements.length - 1]
  const openSheet = () => { setDraft(measurements.find((m) => m.date === today) ?? { date: today }); setOpen(true) }
  const date = (d: string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })

  return (
    <section className="glass stack" style={{ gap: 10 }}>
      <div className="row between">
        <p className="eyebrow">Metingen</p>
        {last && <span className="faint small">laatst {date(last.date)}</span>}
      </div>
      {!last && <p className="muted small">Meet elke 2 tot 4 weken je omtrek met een meetlint. Op de weegschaal zie je spier en vet niet apart; met een meetlint wel.</p>}
      {last && FIELDS.filter((f) => last[f.key] !== undefined).map((f) => {
        const v = last[f.key]!, f0 = first !== last ? first[f.key] : undefined
        const d = f0 !== undefined ? v - f0 : null
        return (
          <div key={f.key} className="row between small">
            <span>{f.label}</span>
            <span>{formatNumber(v, 1)} cm {d !== null && d !== 0 && <span className="muted">({d > 0 ? '+' : '−'}{formatNumber(Math.abs(d), 1)})</span>}</span>
          </div>
        )
      })}
      <button className="btn btn-secondary btn-block" onClick={openSheet}>{measurements.some((m) => m.date === today) ? 'Meting van vandaag aanpassen' : 'Nieuwe meting'}</button>

      <Sheet open={open} title="Meting van vandaag" onClose={() => setOpen(false)}>
        <p className="muted small">Meet 's ochtends, met het lint strak maar niet knellend. Velden die je leeg laat slaan we over.</p>
        <div className="stack" style={{ gap: 8 }}>
          {FIELDS.map((f) => (
            <div key={f.key} className="stack" style={{ gap: 2 }}>
              <DayInput label={`${f.label} · ${f.help}`} unit="cm" min={10} max={250} value={draft[f.key]} onSave={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-block" onClick={() => {
          if (FIELDS.some((f) => draft[f.key] !== undefined)) onSave(draft)
          setOpen(false)
        }}>Opslaan</button>
      </Sheet>
    </section>
  )
}
