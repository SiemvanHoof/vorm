import { HeroArt } from '../components/HeroArt'
import { RECIPES } from '../data/recipes'
import { FOODS } from '../data/foods'
import { EXERCISES } from '../logic/exercises'

export function Welcome({ onStart, onHavePlan }: { onStart: () => void; onHavePlan: () => void }) {
  const labels = [
    { text: 'Persoonlijk plan', style: { top: '22%', left: 18 } },
    { text: `${EXERCISES.length} oefeningen`, style: { top: '40%', right: 18 } },
    { text: `${RECIPES.length} recepten`, style: { top: '62%', left: 30 } },
    { text: `${FOODS.length} Jumbo-producten`, style: { top: '76%', right: 26 } },
  ]
  return (
    <div className="welcome">
      <div className="welcome-hero">
        <div className="welcome-grid" aria-hidden />
        <div className="welcome-art"><HeroArt /></div>
        {labels.map((l, i) => <span key={l.text} className="float-label" style={{ ...l.style, animationDelay: `${0.3 + i * 0.15}s` }}>{l.text}</span>)}
        <div className="welcome-brand">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} width={44} height={44} alt="" style={{ borderRadius: 12 }} />
          <span className="head">VORM</span>
        </div>
      </div>

      <div className="stack welcome-body">
        <p className="eyebrow">Training · Voeding · Bijsturen</p>
        <h1 className="h-xl">Bouw je<br />sterkste vorm.</h1>
        <p className="muted">Een plan op basis van jouw lichaam, agenda en doel, en elke week een stap scherper.</p>
        <div className="stack" style={{ gap: 12, marginTop: 10 }}>
          <button className="btn btn-accent btn-block" onClick={onStart}>Start</button>
          <button className="btn btn-secondary btn-block" onClick={onHavePlan}>Ik heb al een plan</button>
        </div>
      </div>
    </div>
  )
}
