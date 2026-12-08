import { MeasureCard } from '../components/stats/MeasureCard'
import { MusclesCard } from '../components/stats/MusclesCard'
import { OutCompareCard } from '../components/stats/OutCompareCard'
import { PhotosCard } from '../components/stats/PhotosCard'
import { SleepCard } from '../components/stats/SleepCard'
import { StrengthCard } from '../components/stats/StrengthCard'
import { WeightCard } from '../components/stats/WeightCard'
import { ScreenHeader } from '../components/ui'
import type { OutPlan } from '../logic/goingOut'
import type { TrainingPlan } from '../logic/plan'
import type { Profile } from '../logic/profile'
import { useTracking } from '../state/useTracking'

export function Stats({ profile, plan, outPlan, onProfile }: {
  profile: Profile | null; plan: TrainingPlan | null; outPlan: OutPlan; onProfile: (p: Profile) => void
}) {
  const t = useTracking()
  if (!profile || !t.ready) return <div className="screen"><ScreenHeader eyebrow="Voortgang" title="Stats" /></div>
  const weighIns = t.days.filter((d) => d.kg !== undefined).map((d) => ({ date: d.date, kg: d.kg! }))
  return (
    <div className="screen">
      <ScreenHeader eyebrow="Voortgang" title="Stats" />
      <div className="stack" style={{ gap: 16 }}>
        <WeightCard t={t} profile={profile} onProfile={onProfile} />
        <StrengthCard workouts={t.workouts} />
        <MusclesCard workouts={t.workouts} plan={plan} />
        <SleepCard days={t.days} />
        <OutCompareCard weighIns={weighIns} outPlan={outPlan} planStart={t.planStart} />
        <MeasureCard measurements={t.measurements} onSave={t.saveMeasurement} />
        <PhotosCard photos={t.photos} onAdd={t.addPhoto} onDelete={t.deletePhoto} />
      </div>
    </div>
  )
}
