import { IconTrain } from '../components/Icons'
import { ScreenHeader, SegBar, StatCard } from '../components/ui'

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'Goedenacht'
  if (h < 12) return 'Goedemorgen'
  if (h < 18) return 'Goedemiddag'
  return 'Goedenavond'
}

export function Home({ onTrain }: { onTrain: () => void }) {
  const today = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className="screen">
      <ScreenHeader eyebrow={today} title={greeting()} />

      <section className="glass hero stack" style={{ gap: 14 }}>
        <div className="row between">
          <span className="chip accent">Vandaag</span>
          <span className="faint small">Week 1 · Dag 1</span>
        </div>
        <h2 className="h-m">Nog geen plan</h2>
        <p className="muted small">Na de vragenlijst zie je hier je workout, je kcal en je eiwit voor vandaag.</p>
        <SegBar total={6} done={0} />
        <button className="btn btn-primary" onClick={onTrain}><IconTrain size={20} /> Naar training</button>
      </section>

      <div className="row between">
        <h2 className="h-s">Quick stats</h2>
        <span className="faint small">deze week</span>
      </div>
      <div className="hscroll">
        <StatCard label="Gewicht (7d gem.)" value="—" unit="kg" />
        <StatCard label="Kcal vandaag" value="—" />
        <StatCard label="Eiwit" value="—" unit="g" />
        <StatCard label="Workouts" value="0" unit="/ —" />
      </div>
    </div>
  )
}
