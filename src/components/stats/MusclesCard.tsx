import { MUSCLE_NAME, type Muscle } from '../../logic/exercises'
import { formatNumber } from '../../logic/format'
import { weeklyVolume, type TrainingPlan } from '../../logic/plan'
import { setsPerMuscle, WEEK } from '../../logic/stats'
import type { Workout } from '../../logic/workout'

/** Maandag 00:00 (lokale tijd) van deze week. */
export function mondayStart(now = new Date()): number {
  const d = new Date(now); d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

/** Gedane sets per spier deze week tegenover wat je schema per week plant. */
export function MusclesCard({ workouts, plan }: { workouts: Workout[]; plan: TrainingPlan | null }) {
  if (!plan) return null
  const from = mondayStart()
  const done = setsPerMuscle(workouts, from, from + WEEK)
  const target = weeklyVolume(plan.sessions)
  const muscles = (Object.keys(target) as Muscle[]).filter((m) => (target[m] ?? 0) > 0).sort((a, b) => (target[b] ?? 0) - (target[a] ?? 0))
  const fmt = (n: number) => formatNumber(n, n % 1 ? 1 : 0)
  return (
    <section className="glass stack" style={{ gap: 12 }}>
      <div className="stack" style={{ gap: 4 }}>
        <p className="eyebrow">Sets per spier · deze week</p>
        <p className="faint" style={{ fontSize: 12 }}>Opwarmsets tellen niet mee. Een spier die meehelpt telt voor een halve set.</p>
      </div>
      {muscles.map((m) => {
        const d = done[m] ?? 0, tg = target[m] ?? 0
        const pct = Math.min(100, (d / tg) * 100)
        return (
          <div key={m} className="stack" style={{ gap: 6 }}>
            <div className="row between small">
              <span>{MUSCLE_NAME[m]}</span>
              <span className={d >= tg ? '' : 'muted'} style={d >= tg ? { color: 'var(--done)' } : undefined}>{fmt(d)} / {fmt(tg)}{d >= tg ? ' ✓' : ''}</span>
            </div>
            <div className="bar"><span style={{ width: `${pct}%`, background: d >= tg ? 'var(--done)' : 'var(--accent)' }} /></div>
          </div>
        )
      })}
    </section>
  )
}
