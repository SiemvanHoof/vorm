import { useEffect, useState } from 'react'
import { ExerciseThumb } from '../components/ExerciseThumb'
import { IconTrain } from '../components/Icons'
import { Logger } from '../components/Logger'
import { EmptyState, ScreenHeader } from '../components/ui'
import { db, getSetting, setSetting } from '../db'
import { EXERCISE_BY_ID, availableFrom, injuredJoints } from '../logic/exercises'
import { formatDuration, formatNumber } from '../logic/format'
import type { Session, TrainingPlan } from '../logic/plan'
import { WEEKDAYS_LONG, type Profile } from '../logic/profile'
import { createWorkout, deloadSuggested, progress, workoutVolume, type Workout } from '../logic/workout'

const DAY_MS = 86_400_000

export function Train({ profile, plan, onSwap }: { profile: Profile | null; plan: TrainingPlan | null; onSwap: (key: string, id: string) => void }) {
  const [active, setActive] = useState<Workout | null | undefined>(undefined)
  const [history, setHistory] = useState<Workout[]>([])
  const [deloadUntil, setDeloadUntil] = useState(0)
  const [since, setSince] = useState(Date.now())
  const [justDone, setJustDone] = useState<Workout | null>(null)

  useEffect(() => {
    (async () => {
      setActive(await getSetting<Workout | null>('activeWorkout', null))
      setHistory(await db.workouts.orderBy('startedAt').toArray())
      setDeloadUntil(await getSetting('deloadUntil', 0))
      setSince(await getSetting('lastDeload', await getSetting('planStart', Date.now())))
    })()
  }, [])

  if (active === undefined) return <div className="screen" />
  if (!profile || !plan) {
    return <div className="screen"><ScreenHeader eyebrow="Training" title="Train" />
      <EmptyState icon={<IconTrain />} title="Nog geen schema" text="Vul eerst de vragenlijst in, dan staan hier je trainingen klaar." /></div>
  }

  const available = availableFrom(profile.location, profile.equipment)
  const injured = injuredJoints(profile.injuries)

  const save = (w: Workout | null) => { setActive(w); setSetting('activeWorkout', w) }
  const start = (s: Session) => { setJustDone(null); save(createWorkout(s, history, Date.now() < deloadUntil)) }

  if (active) {
    return <Logger workout={active} onChange={save} available={available} injured={injured}
      onSwapPlan={(i, id) => onSwap(`${active.session}#${i}`, id)}
      onDiscard={() => save(null)}
      onFinish={async () => {
        const w: Workout = { ...active, finishedAt: Date.now(), exercises: active.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length) }
        const id = await db.workouts.add(w)
        setHistory([...history, { ...w, id }])
        setJustDone(w)
        save(null)
        scrollTo({ top: 0 })
      }} />
  }

  const todayIdx = (new Date().getDay() + 6) % 7
  // Eerstvolgende geplande sessie vanaf vandaag
  let nextDay = -1
  for (let k = 0; k < 7; k++) if (plan.week[(todayIdx + k) % 7].session) { nextDay = (todayIdx + k) % 7; break }
  const nextSession = nextDay >= 0 ? plan.sessions.find((s) => s.name === plan.week[nextDay].session)! : plan.sessions[0]
  const isToday = nextDay === todayIdx
  const deloadActive = Date.now() < deloadUntil
  const suggestDeload = !deloadActive && deloadSuggested(since, history, nextSession.name)
  const recent = [...history].reverse().slice(0, 5)

  return (
    <div className="screen">
      <ScreenHeader eyebrow="Training" title="Train" />

      {justDone && (
        <section className="glass hero stack" style={{ gap: 8, animation: 'fade-in .4s ease both' }}>
          <span className="chip accent" style={{ alignSelf: 'flex-start' }}>Voltooid ✓</span>
          <h2 className="h-m">{justDone.session}</h2>
          <p className="muted small">{progress(justDone).done} {progress(justDone).done === 1 ? 'set' : 'sets'} · {formatNumber(workoutVolume(justDone))} kg volume · {formatDuration((justDone.finishedAt! - justDone.startedAt) / 1000)}</p>
        </section>
      )}

      {suggestDeload && (
        <section className="glass stack" style={{ borderColor: 'rgba(242,184,75,.4)' }}>
          <h3 className="h-s">Tijd voor een deload-week?</h3>
          <p className="muted small">Je traint al een tijd zwaar of je prestaties dalen. Een week met de helft van de sets laat je lichaam herstellen, daarna word je weer sterker.</p>
          <button className="btn btn-secondary btn-small" onClick={async () => {
            const until = Date.now() + 7 * DAY_MS
            await setSetting('deloadUntil', until); await setSetting('lastDeload', Date.now())
            setDeloadUntil(until); setSince(Date.now())
          }}>Start deload-week</button>
        </section>
      )}

      <section className="glass hero stack" style={{ gap: 12 }}>
        <div className="row between">
          <span className="chip accent">{isToday ? 'Vandaag' : nextDay >= 0 ? `Volgende: ${WEEKDAYS_LONG[nextDay]}` : 'Volgende'}</span>
          <span className="faint small">± {nextSession.estMinutes} min{deloadActive ? ' · deload' : ''}</span>
        </div>
        <h2 className="h-l">{nextSession.name}</h2>
        <div className="stack" style={{ gap: 6 }}>
          {nextSession.exercises.map((p, i) => {
            const ex = EXERCISE_BY_ID[p.exerciseId]
            return <div key={i} className="row small" style={{ gap: 10 }}>
              <ExerciseThumb pattern={ex.pattern} size={28} />
              <span style={{ flex: 1 }}>{ex.name}</span>
              <span className="muted">{p.sets}×{p.reps.min}–{p.reps.max}</span>
            </div>
          })}
        </div>
        <button className="btn btn-primary" onClick={() => start(nextSession)}><IconTrain size={20} /> Start workout</button>
      </section>

      <h2 className="h-s">Andere sessie starten</h2>
      <div className="stack" style={{ gap: 8 }}>
        {plan.sessions.filter((s) => s !== nextSession).map((s) => (
          <button key={s.name} className="option" onClick={() => start(s)}>
            <span className="stack" style={{ gap: 2, flex: 1 }}>
              <span style={{ fontWeight: 600 }}>{s.name}</span>
              <span className="muted small">{s.exercises.length} oefeningen · ± {s.estMinutes} min</span>
            </span>
            <span className="faint">›</span>
          </button>
        ))}
      </div>

      {recent.length > 0 && <>
        <h2 className="h-s">Laatste workouts</h2>
        <div className="stack" style={{ gap: 8 }}>
          {recent.map((w) => (
            <div key={w.id} className="glass row between" style={{ padding: 14 }}>
              <span className="stack" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600 }}>{w.session}</span>
                <span className="faint small">{new Date(w.startedAt).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </span>
              <span className="muted small">{formatNumber(workoutVolume(w))} kg</span>
            </div>
          ))}
        </div>
      </>}
    </div>
  )
}
