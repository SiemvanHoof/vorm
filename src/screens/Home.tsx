import { IconTrain } from '../components/Icons'
import { NumbersCard } from '../components/NumbersCard'
import { OutCard } from '../components/OutCard'
import type { Nutrition } from '../state/useNutrition'
import { planFromProfile } from '../logic/energy'
import { ScreenHeader, SegBar, StatCard } from '../components/ui'
import type { Profile } from '../logic/profile'
import { formatNumber } from '../logic/format'

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'Goedenacht'
  if (h < 12) return 'Goedemorgen'
  if (h < 18) return 'Goedemiddag'
  return 'Goedenavond'
}

export function Home({ profile, nutrition, onTrain, onQuestionnaire }: { profile: Profile | null; nutrition: Nutrition; onTrain: () => void; onQuestionnaire: () => void }) {
  const plan = profile ? planFromProfile(profile) : null
  const today = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className="screen">
      <ScreenHeader eyebrow={today} title={greeting()} />

      <section className="glass hero stack" style={{ gap: 14 }}>
        <div className="row between">
          <span className="chip accent">Vandaag</span>
          <span className="faint small">Week 1 · Dag 1</span>
        </div>
        {profile ? <>
          <h2 className="h-m">Je profiel is klaar ✓</h2>
          <p className="muted small">Je trainingsschema staat onder Plan, je weekmenu onder Eten.</p>
          <SegBar total={7} done={3} />
          <button className="btn btn-primary" onClick={onTrain}><IconTrain size={20} /> Naar training</button>
        </> : <>
          <h2 className="h-m">Nog geen plan</h2>
          <p className="muted small">Beantwoord een paar vragen (± 3 minuten), dan maakt VORM een plan dat bij jou past.</p>
          <button className="btn btn-primary" onClick={onQuestionnaire}>Vragenlijst invullen</button>
        </>}
      </section>

      {profile && <NumbersCard profile={profile} />}
      {profile && <OutCard n={nutrition} />}

      <div className="row between">
        <h2 className="h-s">Quick stats</h2>
        <span className="faint small">deze week</span>
      </div>
      <div className="hscroll">
        <StatCard label="Gewicht" value={profile?.weightKg ? formatNumber(profile.weightKg, 1) : '—'} unit="kg" />
        <StatCard label="Kcal-doel" value={plan ? formatNumber(Math.round(plan.target.kcal)) : '—'} />
        <StatCard label="Eiwit-doel" value={plan ? formatNumber(Math.round(plan.macros.proteinG)) : '—'} unit="g" />
        <StatCard label="Workouts" value="0" unit="/ —" />
      </div>
    </div>
  )
}
