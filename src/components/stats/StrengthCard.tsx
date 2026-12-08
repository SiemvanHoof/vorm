import { useState } from 'react'
import { EXERCISE_BY_ID } from '../../logic/exercises'
import { formatNumber } from '../../logic/format'
import { strengthSeries, trainedExercises } from '../../logic/stats'
import type { Workout } from '../../logic/workout'
import { Chart } from '../Chart'

/** Kracht per oefening: beste geschatte 1RM per workout. */
export function StrengthCard({ workouts }: { workouts: Workout[] }) {
  const list = trainedExercises(workouts)
  const [sel, setSel] = useState<string | null>(null)
  const id = sel && list.includes(sel) ? sel : list[0]
  if (!id) return (
    <section className="glass stack" style={{ gap: 6 }}>
      <p className="eyebrow">Kracht per oefening</p>
      <p className="muted small">Rond je eerste workout af, dan zie je hier per oefening of je sterker wordt.</p>
    </section>
  )
  const s = strengthSeries(id, workouts)
  const first = s[0], last = s[s.length - 1]
  const diff = last.oneRm - first.oneRm
  return (
    <section className="glass stack" style={{ gap: 10 }}>
      <p className="eyebrow">Kracht per oefening</p>
      <div className="hscroll" style={{ gap: 8 }}>
        {list.map((x) => (
          <button key={x} className={`chip chip-btn${x === id ? ' on' : ''}`} aria-pressed={x === id} onClick={() => setSel(x)}>{EXERCISE_BY_ID[x]?.name ?? x}</button>
        ))}
      </div>
      <div className="row between" style={{ alignItems: 'flex-end' }}>
        <div className="stack" style={{ gap: 4 }}>
          <p className="muted small">Geschatte max</p>
          <p className="big-num">{formatNumber(last.oneRm, 1)} <span className="muted small">kg</span></p>
        </div>
        {s.length > 1 && <span className="chip" style={{ whiteSpace: 'nowrap', flexShrink: 0, color: diff >= 0 ? 'var(--done)' : 'var(--current)' }}>{diff >= 0 ? '+' : '−'}{formatNumber(Math.abs(diff), 1)} kg sinds start</span>}
      </div>
      <Chart label={`Geschatte max van ${EXERCISE_BY_ID[id]?.name}`} line={s.map((p) => ({ t: p.t, v: p.oneRm }))} dots={s.map((p) => ({ t: p.t, v: p.oneRm }))} />
      <p className="faint" style={{ fontSize: 12 }}>Beste set laatst: {formatNumber(last.kg, last.kg % 1 ? 1 : 0)} kg × {last.reps}. De max is een schatting van wat je precies 1 keer zou kunnen tillen (formule van Epley). Je hoeft dat nooit echt te proberen.</p>
    </section>
  )
}
