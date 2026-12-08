import { Greeting } from '../components/home/Greeting'
import { NextWorkoutCard } from '../components/home/NextWorkoutCard'
import { WeekSummary } from '../components/home/WeekSummary'
import { NumbersCard } from '../components/NumbersCard'
import { OutCard } from '../components/OutCard'
import { StatCard } from '../components/ui'
import { planFromProfile } from '../logic/energy'
import { formatNumber } from '../logic/format'
import { nextWorkout, weekDots, weekProgress, weekStart } from '../logic/home'
import type { TrainingPlan } from '../logic/plan'
import type { Profile } from '../logic/profile'
import { avgAround, isoDay, planWeek } from '../logic/stats'
import type { Nutrition } from '../state/useNutrition'
import { useTracking } from '../state/useTracking'

export function Home({ profile, plan, nutrition, onTrain, onPlan, onProfile, onQuestionnaire }: {
  profile: Profile | null; plan: TrainingPlan | null; nutrition: Nutrition
  onTrain: () => void; onPlan: () => void; onProfile: () => void; onQuestionnaire: () => void
}) {
  const t = useTracking()
  const energy = profile ? planFromProfile(profile) : null
  const now = new Date()

  if (!profile) {
    return (
      <div className="screen">
        <Greeting profile={null} onProfile={onProfile} />
        <section className="glass hero stack" style={{ gap: 14 }}>
          <h2 className="h-m">Nog geen plan</h2>
          <p className="muted small">Beantwoord een paar vragen (± 3 minuten), dan maakt VORM een plan dat bij jou past.</p>
          <button className="btn btn-accent" onClick={onQuestionnaire}>Vragenlijst invullen</button>
        </section>
      </div>
    )
  }

  const dots = plan ? weekDots(plan.week, t.workouts, now) : []
  const next = plan && t.ready ? nextWorkout(plan, t.workouts, now) : null
  const progress = weekProgress(dots)
  const weighIns = t.days.filter((d) => d.kg !== undefined).map((d) => ({ date: d.date, kg: d.kg! }))
  const avg = avgAround(weighIns, isoDay(Date.now()))

  return (
    <div className="screen">
      <Greeting profile={profile} onProfile={onProfile} />
      {next && <NextWorkoutCard next={next} week={planWeek(t.planStart, next.date)} day={next.date < weekStart(now) + 7 * 86_400_000 ? progress.done + 1 : 1} onOpen={onTrain} />}
      {plan && <WeekSummary dots={dots} onOpen={onPlan} />}

      <NumbersCard profile={profile} />
      <OutCard n={nutrition} />

      <div className="row between">
        <h2 className="h-s">Quick stats</h2>
        <span className="faint small">deze week</span>
      </div>
      <div className="hscroll">
        <StatCard label={avg ? 'Gewicht (gem. 7 dagen)' : 'Gewicht'} value={formatNumber(avg?.avg ?? profile.weightKg ?? 0, 1)} unit="kg" />
        <StatCard label="Kcal-doel" value={energy ? formatNumber(Math.round(energy.target.kcal)) : '—'} />
        <StatCard label="Eiwit-doel" value={energy ? formatNumber(Math.round(energy.macros.proteinG)) : '—'} unit="g" />
        <StatCard label="Workouts" value={String(progress.done)} unit={`/ ${progress.planned}`} />
      </div>
    </div>
  )
}
