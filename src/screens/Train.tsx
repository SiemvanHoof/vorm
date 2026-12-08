import { useEffect, useState } from 'react'
import { SessionView } from '../components/SessionView'
import { IconTrain } from '../components/Icons'
import { Logger } from '../components/Logger'
import { EmptyState, ScreenHeader } from '../components/ui'
import { db, getSetting, setSetting } from '../db'
import { availableFrom, injuredJoints } from '../logic/exercises'
import { formatNumber } from '../logic/format'
import type { Session, TrainingPlan } from '../logic/plan'
import type { Profile } from '../logic/profile'
import { nextWorkout, weekStart } from '../logic/home'
import { planWeek } from '../logic/stats'
import { createWorkout, deloadSuggested, summarize, workoutVolume, type Workout } from '../logic/workout'
import { WorkoutSummaryView } from '../components/WorkoutSummaryView'

const DAY_MS = 86_400_000

export function Train({ profile, plan, onSwap }: { profile: Profile | null; plan: TrainingPlan | null; onSwap: (key: string, id: string) => void }) {
  const [active, setActive] = useState<Workout | null | undefined>(undefined)
  const [history, setHistory] = useState<Workout[]>([])
  const [deloadUntil, setDeloadUntil] = useState(0)
  const [since, setSince] = useState(Date.now())
  const [viewing, setViewing] = useState<Workout | null>(null)
  const [planStart, setPlanStart] = useState(Date.now())
  const [picked, setPicked] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      setActive(await getSetting<Workout | null>('activeWorkout', null))
      setHistory(await db.workouts.orderBy('startedAt').toArray())
      setDeloadUntil(await getSetting('deloadUntil', 0))
      const ps = await getSetting('planStart', Date.now())
      setPlanStart(ps)
      setSince(await getSetting('lastDeload', ps))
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
  const start = (s: Session) => { setViewing(null); setPicked(null); save(createWorkout(s, history, Date.now() < deloadUntil)) }

  if (active) {
    return <Logger workout={active} onChange={save} available={available} injured={injured}
      onSwapPlan={(i, id) => onSwap(`${active.session}#${i}`, id)}
      onDiscard={() => save(null)}
      onFinish={async () => {
        const w: Workout = { ...active, finishedAt: Date.now(), exercises: active.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length) }
        const id = await db.workouts.add(w)
        setHistory([...history, { ...w, id }])
        setViewing({ ...w, id })
        save(null)
        scrollTo({ top: 0 })
      }} />
  }

  if (viewing) {
    return <div className="screen"><WorkoutSummaryView workout={viewing} s={summarize(viewing, history.filter((h) => h.id !== viewing.id), planStart)} onClose={() => setViewing(null)} /></div>
  }

  const now = new Date()
  const finished = history.filter((w) => w.finishedAt)
  const next = nextWorkout(plan, finished, now)
  const nextSession = (picked && plan.sessions.find((x) => x.name === picked)) || next?.session || plan.sessions[0]
  const isNext = !picked || picked === next?.session.name
  const monday = weekStart(now)
  const doneThisWeek = finished.filter((w) => w.startedAt >= monday).length
  const sessionDate = isNext && next ? next.date : now.getTime()
  const dayNr = sessionDate < monday + 7 * DAY_MS ? doneThisWeek + 1 : 1
  const todayStart = new Date(now).setHours(0, 0, 0, 0)
  const doneToday = new Set(finished.filter((w) => w.startedAt >= todayStart && w.session === nextSession.name).flatMap((w) => w.exercises.map((e) => e.exerciseId)))
  const deloadActive = Date.now() < deloadUntil
  const suggestDeload = !deloadActive && deloadSuggested(since, history, nextSession.name)
  const recent = [...history].reverse().slice(0, 5)

  return (
    <div className="screen">
      <ScreenHeader eyebrow="Training" title="Train" />


      {suggestDeload && (
        <section className="glass stack" style={{ borderColor: 'rgba(255,209,102,.4)' }}>
          <h3 className="h-s">Tijd voor een deload-week?</h3>
          <p className="muted small">Je traint al een tijd zwaar of je prestaties dalen. Een week met de helft van de sets laat je lichaam herstellen, daarna word je weer sterker.</p>
          <button className="btn btn-secondary btn-small" onClick={async () => {
            const until = Date.now() + 7 * DAY_MS
            await setSetting('deloadUntil', until); await setSetting('lastDeload', Date.now())
            setDeloadUntil(until); setSince(Date.now())
          }}>Start deload-week</button>
        </section>
      )}

      {picked && <button className="btn btn-secondary btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setPicked(null)}>← Terug naar je volgende workout</button>}
      <SessionView session={nextSession} inDays={isNext && next ? next.inDays : null} week={planWeek(planStart, sessionDate)} day={dayNr}
        history={finished} doneToday={doneToday} deload={deloadActive} onStart={() => start(nextSession)} />

      <h2 className="h-s">Andere sessie bekijken</h2>
      <div className="stack" style={{ gap: 8 }}>
        {plan.sessions.filter((s) => s !== nextSession).map((s) => (
          <button key={s.name} className="option" onClick={() => { setPicked(s.name); scrollTo({ top: 0, behavior: 'smooth' }) }}>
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
            <button key={w.id} className="glass row between" style={{ padding: 14, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', width: '100%' }} onClick={() => setViewing(w)}>
              <span className="stack" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600 }}>{w.session}</span>
                <span className="faint small">{new Date(w.startedAt).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </span>
              <span className="muted small">{formatNumber(workoutVolume(w))} kg ›</span>
            </button>
          ))}
        </div>
      </>}
    </div>
  )
}
