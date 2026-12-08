import type { Muscle } from '../logic/exercises'
import { EXERCISE_BY_ID } from '../logic/exercises'
import { formatNumber } from '../logic/format'
import type { Workout, WorkoutSummary } from '../logic/workout'
import { IconBolt, IconClock, IconTrend, IconTrophy, IconWeight } from './Icons'
import { MuscleMap } from './MuscleMap'

/** Samenvatting na de workout: hero met spierkaart, chips, 'Voltooid · datum', week/dag en Quick stats. */
export function WorkoutSummaryView({ workout, s, onClose }: { workout: Workout; s: WorkoutSummary; onClose: () => void }) {
  const muscles = new Set<Muscle>(); const helpers = new Set<Muscle>()
  for (const e of workout.exercises.filter((x) => x.sets.some((st) => st.done))) {
    const ex = EXERCISE_BY_ID[e.exerciseId]
    ex.primary.forEach((m) => muscles.add(m)); ex.secondary.forEach((m) => helpers.add(m))
  }
  const date = new Date(workout.finishedAt ?? workout.startedAt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })
  const pct = s.volumeChangePct
  const chip = (icon: React.ReactNode, text: string) => <span className="chip summary-chip">{icon}{text}</span>

  return (
    <div className="stack" style={{ gap: 16, animation: 'fade-in .4s ease both' }}>
      <section className="summary-hero">
        <button className="icon-btn" style={{ position: 'absolute', top: 14, left: 14, zIndex: 2 }} aria-label="Terug" onClick={onClose}>←</button>
        <div className="summary-art"><MuscleMap primary={[...muscles]} secondary={[...helpers].filter((m) => !muscles.has(m))} size={250} /></div>
        <div className="stack" style={{ gap: 10, padding: '0 18px 16px', position: 'relative' }}>
          <h1 className="h-l">{workout.session}</h1>
          <div className="chips">
            {chip(<IconBolt size={14} />, `${s.exercises} ${s.exercises === 1 ? 'oefening' : 'oefeningen'}`)}
            {chip(<IconClock size={14} />, `${s.minutes} min`)}
            {s.prs.length > 0 && chip(<IconTrophy size={14} />, `${s.prs.length} ${s.prs.length === 1 ? 'nieuw record' : 'nieuwe records'}`)}
            {pct !== null && chip(<IconTrend size={14} />, `${pct >= 0 ? '+' : ''}${pct}% volume`)}
            {s.volume > 0 && chip(<IconWeight size={14} />, `${formatNumber(Math.round(s.volume))} kg totaal`)}
          </div>
        </div>
        <div className="summary-done">Voltooid · {date}</div>
      </section>

      <p className="muted" style={{ textAlign: 'center' }}>Week {s.week} <span className="faint">•</span> <span className="small">Dag {s.day}</span></p>

      {s.prs.length > 0 && (
        <section className="glass stack" style={{ gap: 8 }}>
          <p className="eyebrow">Nieuwe records 🏆</p>
          {s.prs.map((p) => (
            <div key={p.exerciseId} className="row between small">
              <span>{EXERCISE_BY_ID[p.exerciseId].name}</span>
              <span className="muted">± {formatNumber(p.oneRm, 1)} kg max (geschat)</span>
            </div>
          ))}
        </section>
      )}

      <p className="eyebrow">Quick stats</p>
      <div className="hscroll">
        <div className="glass stat-big"><p className="muted small">Totale tijd</p><p className="head"><b>{s.minutes}</b> <span className="muted small">min</span></p></div>
        <div className="glass stat-big"><p className="muted small row" style={{ gap: 6 }}>Totaal volume {pct !== null && pct > 0 && <IconTrend size={14} style={{ color: 'var(--done)' }} />}</p><p className="head"><b>{formatNumber(Math.round(s.volume))}</b> <span className="muted small">kg</span></p></div>
        <div className="glass stat-big"><p className="muted small">Sets</p><p className="head"><b>{s.sets}</b></p></div>
        {s.bestSet && <div className="glass stat-big"><p className="muted small">Beste set</p><p className="head"><b>{formatNumber(s.bestSet.kg, s.bestSet.kg % 1 ? 1 : 0)}</b> <span className="muted small">kg × {s.bestSet.reps}</span></p><p className="faint" style={{ fontSize: 11 }}>{EXERCISE_BY_ID[s.bestSet.exerciseId].name}</p></div>}
      </div>

      <button className="btn btn-primary btn-block" onClick={onClose}>Klaar</button>
    </div>
  )
}
