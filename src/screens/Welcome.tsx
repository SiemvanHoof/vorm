import { HeroArt } from '../components/HeroArt'

export function Welcome({ onStart, onHavePlan }: { onStart: () => void; onHavePlan: () => void }) {
  return (
    <div className="screen" style={{ minHeight: '100dvh', paddingBottom: 'calc(var(--safe-bottom) + 28px)', justifyContent: 'space-between' }}>
      <div className="row" style={{ gap: 10 }}>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} width={36} height={36} alt="" style={{ borderRadius: 10 }} />
        <span className="head" style={{ fontWeight: 800, letterSpacing: '0.18em' }}>VORM</span>
      </div>

      <div style={{ margin: '0 -20px' }}>
        <HeroArt />
      </div>

      <div className="stack" style={{ gap: 14 }}>
        <p className="eyebrow">Training · Voeding · Bijsturen</p>
        <h1 className="h-xl">Bouw je<br />sterkste vorm.</h1>
        <p className="muted">Een plan op basis van jouw lichaam, agenda en doel — en elke week een stap scherper.</p>
      </div>

      <div className="stack" style={{ gap: 12, marginTop: 8 }}>
        <button className="btn btn-primary btn-block" onClick={onStart}>Start</button>
        <button className="btn btn-secondary btn-block" onClick={onHavePlan}>Ik heb al een plan</button>
      </div>
    </div>
  )
}
