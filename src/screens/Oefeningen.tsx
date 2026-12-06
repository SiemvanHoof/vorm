import { useMemo, useState } from 'react'
import { ExerciseImage } from '../components/ExerciseImage'
import { ExerciseSheet } from '../components/ExerciseSheet'
import { EXERCISES, MUSCLE_NAME, canDo, type Available, type Joint, type Muscle } from '../logic/exercises'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const EQUIP: Record<string, string> = { halterstang: 'Halter', dumbbell: 'Dumbbells', machine: 'Machine', kabel: 'Kabel', lichaamsgewicht: 'Eigen gewicht', kettlebell: 'Kettlebell', elastiek: 'Elastiek' }

/** Oefeningenbibliotheek: zoeken, filteren per spier, A–Z. */
export function Oefeningen({ available, injured }: { available: Available; injured: Joint[] }) {
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<Muscle | 'alle'>('alle')
  const [open, setOpen] = useState<string | null>(null)

  const list = useMemo(() => EXERCISES
    .filter((e) => muscle === 'alle' || e.primary.includes(muscle) || e.secondary.includes(muscle))
    .filter((e) => !q || norm(e.name).includes(norm(q)))
    .sort((a, b) => a.name.localeCompare(b.name, 'nl')), [q, muscle])

  const sections = useMemo(() => {
    const m = new Map<string, typeof list>()
    for (const e of list) { const L = norm(e.name)[0].toUpperCase(); m.set(L, [...(m.get(L) ?? []), e]) }
    return [...m.entries()]
  }, [list])

  return (
    <div className="stack" style={{ gap: 14, position: 'relative' }}>
      <input className="text-input" placeholder={`Zoek in ${EXERCISES.length} oefeningen…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="hscroll" style={{ gap: 8 }}>
        {(['alle', ...(Object.keys(MUSCLE_NAME) as Muscle[])] as const).map((m) => (
          <button key={m} className={`chip chip-btn ${muscle === m ? 'on' : ''}`} onClick={() => setMuscle(m)} style={{ whiteSpace: 'nowrap' }}>
            {m === 'alle' ? 'Alle' : MUSCLE_NAME[m]}
          </button>
        ))}
      </div>
      <p className="faint small">{list.length} oefeningen</p>

      <div style={{ paddingRight: 22 }} className="stack">
        {sections.map(([L, items]) => (
          <section key={L} id={`az-${L}`} className="stack" style={{ gap: 8, scrollMarginTop: 16 }}>
            <p className="eyebrow">{L}</p>
            {items.map((e) => {
              const ok = canDo(e, available)
              return (
                <button key={e.id} className="option" style={{ padding: 10, opacity: ok ? 1 : 0.5 }} onClick={() => setOpen(e.id)}>
                  <ExerciseImage id={e.id} size={56} />
                  <span className="stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                    <span style={{ fontWeight: 600 }}>{e.name}</span>
                    <span className="muted small">{[...e.primary, ...e.secondary].map((m) => MUSCLE_NAME[m]).join(', ')}</span>
                    <span className="faint small">{EQUIP[e.equipment]}{ok ? '' : ' · niet met jouw materiaal'}</span>
                  </span>
                </button>
              )
            })}
          </section>
        ))}
      </div>

      <nav className="az-index" aria-label="Snel naar letter">
        {sections.map(([L]) => (
          <button key={L} onClick={() => document.getElementById(`az-${L}`)?.scrollIntoView({ behavior: 'smooth' })}>{L}</button>
        ))}
      </nav>

      <ExerciseSheet open={!!open} onClose={() => setOpen(null)} exerciseId={open} available={available} injured={injured} />
    </div>
  )
}
