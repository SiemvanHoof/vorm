import { EXERCISE_BY_ID, type Muscle } from '../../logic/exercises'
import { inDaysLabel, type NextWorkout } from '../../logic/home'
import { IconBolt, IconClock } from '../Icons'
import { MuscleMap } from '../MuscleMap'

/** Grote kaart met je volgende workout: spierkaart als beeld, badge wanneer, chips en naam. */
export function NextWorkoutCard({ next, week, day, onOpen }: { next: NextWorkout; week: number; day: number; onOpen: () => void }) {
  const s = next.session
  const primary = new Set<Muscle>(); const helpers = new Set<Muscle>()
  for (const e of s.exercises) { const ex = EXERCISE_BY_ID[e.exerciseId]; ex?.primary.forEach((m) => primary.add(m)); ex?.secondary.forEach((m) => helpers.add(m)) }
  const when = next.inDays > 1 ? new Date(next.date).toLocaleDateString('nl-NL', { weekday: 'long' }) : ''
  return (
    <section className="stack" style={{ gap: 10 }}>
      <p className="eyebrow">Volgende workout</p>
      <button className="next-card" onClick={onOpen} aria-label={`${s.name} openen`}>
        <div className="next-art"><MuscleMap primary={[...primary]} secondary={[...helpers].filter((m) => !primary.has(m))} size={210} /></div>
        <span className="chip next-when">{inDaysLabel(next.inDays)}{when ? ` · ${when}` : ''}</span>
        <span className="next-chips">
          <span className="chip summary-chip"><IconBolt size={14} />{s.exercises.length} oefeningen</span>
          <span className="chip summary-chip"><IconClock size={14} />± {s.estMinutes} min</span>
        </span>
        <span className="next-title">
          <b className="head">{s.name}</b>
          <span className="small muted">Week {week} · Dag {day}</span>
        </span>
      </button>
    </section>
  )
}
