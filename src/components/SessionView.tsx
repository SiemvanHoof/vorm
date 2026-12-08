import { EXERCISE_BY_ID, MUSCLE_NAME, type Muscle } from '../logic/exercises'
import { formatNumber } from '../logic/format'
import { inDaysLabel } from '../logic/home'
import type { Session } from '../logic/plan'
import { historyFor, type Workout } from '../logic/workout'
import { ExerciseImage } from './ExerciseImage'
import { IconBolt, IconCheck, IconClock, IconTrain } from './Icons'
import { MuscleMap } from './MuscleMap'

const rest = (s: number) => (s >= 120 ? `${formatNumber(s / 60, s % 60 ? 1 : 0)} min rust` : `${s} sec rust`)

/** Sessie vóór de start: hero met spierkaart, chips, startknop, week/dag en oefeningkaarten. */
export function SessionView({ session, inDays, week, day, history, doneToday, deload, onStart }: {
  session: Session; inDays: number | null; week: number; day: number; history: Workout[]
  /** Oefeningen die je vandaag al in deze sessie hebt afgerond */
  doneToday: Set<string>; deload: boolean; onStart: () => void
}) {
  const primary = new Set<Muscle>(); const helpers = new Set<Muscle>()
  for (const e of session.exercises) { const ex = EXERCISE_BY_ID[e.exerciseId]; ex?.primary.forEach((m) => primary.add(m)); ex?.secondary.forEach((m) => helpers.add(m)) }
  return (
    <div className="stack" style={{ gap: 14 }}>
      <section className="session-hero">
        <div className="session-art"><MuscleMap primary={[...primary]} secondary={[...helpers].filter((m) => !primary.has(m))} size={230} /></div>
        {inDays !== null && <span className="chip next-when">{inDaysLabel(inDays)}</span>}
        {deload && <span className="chip" style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,209,102,.18)', borderColor: 'rgba(255,209,102,.45)' }}>Deload-week</span>}
        <div className="session-foot">
          <h2 className="head" style={{ fontSize: 30, fontWeight: 800 }}>{session.name}</h2>
          <div className="row" style={{ gap: 8 }}>
            <span className="chip summary-chip"><IconBolt size={14} />{session.exercises.length} oefeningen</span>
            <span className="chip summary-chip"><IconClock size={14} />± {session.estMinutes} min</span>
          </div>
          <button className="btn btn-accent btn-block" onClick={onStart}><IconTrain size={20} /> {doneToday.size ? 'Nog een keer starten' : 'Start workout'}</button>
        </div>
      </section>
      <p className="muted" style={{ textAlign: 'center' }}>Week {week} <span className="faint">•</span> <span className="small">Dag {day}</span></p>

      <div className="stack" style={{ gap: 10 }}>
        {session.exercises.map((p, i) => {
          const ex = EXERCISE_BY_ID[p.exerciseId]
          const last = historyFor(p.exerciseId, history).at(-1)
          const kg = last ? Math.max(...last.map((s) => s.kg)) : null
          const done = doneToday.has(p.exerciseId)
          return (
            <div key={i} className={`ex-row glass${done ? ' done' : ''}`}>
              {done && <span className="ex-row-badge"><IconCheck size={11} /> Klaar</span>}
              <ExerciseImage id={p.exerciseId} size={76} />
              <div className="stack" style={{ gap: 3, flex: 1, minWidth: 0 }}>
                <b style={{ fontWeight: 650 }}>{ex.name}</b>
                <span className="muted small">{ex.primary.map((m) => MUSCLE_NAME[m]).join(', ')}</span>
                <span className="faint" style={{ fontSize: 12 }}>
                  {p.sets} sets · {p.reps.min}–{p.reps.max} reps{kg ? ` · ${formatNumber(kg, kg % 1 ? 1 : 0)} kg vorige keer` : ''} · {rest(p.restSec)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
