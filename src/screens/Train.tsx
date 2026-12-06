import { useEffect, useState } from 'react'
import { IconArrowDown, IconArrowUp, IconCheck, IconFlag } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { SegBar } from '../components/ui'
import { formatDuration } from '../logic/format'

/**
 * STAP 1: alleen een ontwerp-voorbeeld van de workout-logger met nepdata,
 * zodat je de stijl op je telefoon kunt beoordelen. De echte logger komt in stap 4.
 */
type SetType = 'WU' | 'WRK' | 'DS'
interface DemoSet { type: SetType; kg: number; reps: number; rpe: number | null; prevKg: number; prevReps: number }

const DEMO: DemoSet[] = [
  { type: 'WU', kg: 40, reps: 10, rpe: null, prevKg: 40, prevReps: 10 },
  { type: 'WRK', kg: 72.5, reps: 8, rpe: 8, prevKg: 70, prevReps: 8 },
  { type: 'WRK', kg: 72.5, reps: 7, rpe: 9, prevKg: 70, prevReps: 8 },
  { type: 'DS', kg: 55, reps: 10, rpe: 9, prevKg: 55, prevReps: 9 },
]

function Delta({ now, prev }: { now: number; prev: number }) {
  if (now > prev) return <IconArrowUp size={14} style={{ color: 'var(--success)' }} />
  if (now < prev) return <IconArrowDown size={14} style={{ color: 'var(--accent)' }} />
  return <span style={{ width: 14 }} />
}

const typeColor: Record<SetType, string> = { WU: 'var(--warning)', WRK: 'var(--text)', DS: 'var(--accent)' }
const typeName: Record<SetType, string> = { WU: 'warming-up', WRK: 'werkset', DS: 'dropset' }

function UitlegSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="Wat betekent alles?" onClose={onClose}>
      <p className="eyebrow">Soort set (eerste kolom)</p>
      <dl className="def">
        <dt style={{ color: typeColor.WU }}>WU</dt>
        <dd><b>Warming-up.</b> Lichte set om in te komen: spieren en gewrichten opwarmen en de beweging oefenen. Telt níet mee voor je volume en je records.</dd>
        <dt>WRK</dt>
        <dd><b>Werkset.</b> De echte, zware set. Deze tellen mee voor je groei, je volume per spier en je persoonlijke records (PR's).</dd>
        <dt style={{ color: typeColor.DS }}>DS</dt>
        <dd><b>Dropset.</b> Direct na een werkset, zonder rust, het gewicht ~20–30% lichter maken en doorgaan. Extra prikkel voor de spier, kost weinig tijd.</dd>
      </dl>
      <p className="eyebrow">Kolommen</p>
      <dl className="def">
        <dt>SET</dt><dd>Het soort set (zie hierboven).</dd>
        <dt>KG</dt><dd>Het gewicht dat je gebruikt. Bij een halter is dat het totaal: stang + schijven.</dd>
        <dt>REPS</dt><dd>Herhalingen: hoe vaak je de beweging achter elkaar doet.</dd>
        <dt>RPE</dt><dd>Hoe zwaar het voelde, van 1 tot 10. Simpel gezegd: <b>10 min. het aantal herhalingen dat je nog had gekund.</b> RPE 10 = echt niks meer over, RPE 9 = nog 1, RPE 8 = nog 2, RPE 7 = nog 3.</dd>
      </dl>
      <p className="eyebrow">Tekens</p>
      <dl className="def">
        <dt style={{ color: 'var(--success)' }}>↑</dt><dd>Meer dan vorige keer (gewicht of herhalingen). Zo groei je.</dd>
        <dt style={{ color: 'var(--accent)' }}>↓</dt><dd>Minder dan vorige keer. Eén keer is normaal; gebeurt het twee keer achter elkaar, dan stelt de app een stap lichter voor.</dd>
        <dt>◯</dt><dd>Tik op het rondje als je de set gedaan hebt. De rust-timer start dan vanzelf.</dd>
      </dl>
    </Sheet>
  )
}

export function Train() {
  const [done, setDone] = useState<boolean[]>(DEMO.map(() => false))
  const [elapsed, setElapsed] = useState(0)
  const [rest, setRest] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [uitleg, setUitleg] = useState(false)

  useEffect(() => {
    const t = setInterval(() => {
      setElapsed((e) => e + 1)
      if (!paused) setRest((r) => (r === null ? null : r <= 1 ? null : r - 1))
    }, 1000)
    return () => clearInterval(t)
  }, [paused])

  const doneCount = done.filter(Boolean).length
  const pct = Math.round((doneCount / DEMO.length) * 100)

  const toggle = (i: number) => {
    setDone((d) => d.map((v, j) => (j === i ? !v : v)))
    if (!done[i]) { setRest(150); setPaused(false) }
  }

  return (
    <div className="screen" style={{ paddingBottom: 'calc(var(--safe-bottom) + 200px)' }}>
      <header className="stack" style={{ gap: 12 }}>
        <div className="row between">
          <div className="stack" style={{ gap: 2 }}>
            <span className="eyebrow">Voorbeeld · ontwerp</span>
            <h1 className="h-l">Upper A</h1>
          </div>
          <button className="icon-btn" aria-label="Workout afronden"><IconFlag size={20} /></button>
        </div>
        <div className="row between small">
          <span className="muted">⏱ {formatDuration(elapsed)}</span>
          <span className="muted">{pct}% voltooid</span>
        </div>
        <SegBar total={DEMO.length} done={doneCount} active />
      </header>

      <section className="glass stack" style={{ gap: 14 }}>
        <div className="row">
          <div style={{ width: 56, height: 56, borderRadius: 16, flexShrink: 0,
            background: 'linear-gradient(140deg, #6B0F14, #1A0A0B)', display: 'grid', placeItems: 'center' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M3 12h18M6 8v8M18 8v8" /></svg>
          </div>
          <div className="stack" style={{ gap: 2 }}>
            <h2 className="h-s">Bankdrukken (halter)</h2>
            <p className="faint small">Borst · Triceps · Voorste schouder</p>
          </div>
        </div>
        <p className="muted small" style={{ borderLeft: '2px solid var(--accent)', paddingLeft: 10 }}>
          Schouderbladen naar achter, voeten plat. 6–10 herhalingen, RPE 7–9.
        </p>

        <div role="table" className="stack" style={{ gap: 6 }}>
          <div role="row" className="row faint small" style={{ fontWeight: 600, letterSpacing: '.06em' }}>
            <span style={{ width: 44 }}>SET</span><span style={{ flex: 1 }}>KG</span>
            <span style={{ flex: 1 }}>REPS</span><span style={{ width: 40 }}>RPE</span>
            <button className="icon-btn" style={{ width: 32, height: 32, fontSize: 14, fontWeight: 700 }}
              onClick={() => setUitleg(true)} aria-label="Uitleg over de kolommen">?</button>
          </div>
          {DEMO.map((s, i) => (
            <div role="row" key={i} className="row"
              style={{ minHeight: 48, padding: '0 4px', borderRadius: 14,
                background: done[i] ? 'rgba(60,207,122,.10)' : 'rgba(255,255,255,.03)', transition: 'background .25s' }}>
              <span className="head small" style={{ width: 40, fontWeight: 700, color: typeColor[s.type] }} title={typeName[s.type]}>{s.type}</span>
              <span className="row" style={{ flex: 1, gap: 4 }}>{s.kg.toString().replace('.', ',')}<Delta now={s.kg} prev={s.prevKg} /></span>
              <span className="row" style={{ flex: 1, gap: 4 }}>{s.reps}<Delta now={s.reps} prev={s.prevReps} /></span>
              <span className="muted" style={{ width: 40 }}>{s.rpe ?? '–'}</span>
              <button className={`check ${done[i] ? 'on' : ''}`} aria-label={`Set ${i + 1} afvinken`} onClick={() => toggle(i)}>
                {done[i] && <IconCheck size={16} />}
              </button>
            </div>
          ))}
        </div>
        <button className="row small faint" onClick={() => setUitleg(true)}
          style={{ background: 'none', border: 0, padding: '4px 0', gap: 10, flexWrap: 'wrap', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}>
          <span><b style={{ color: typeColor.WU }}>WU</b> warming-up</span>
          <span><b style={{ color: 'var(--text)' }}>WRK</b> werkset</span>
          <span><b style={{ color: typeColor.DS }}>DS</b> dropset</span>
          <span style={{ textDecoration: 'underline' }}>meer uitleg</span>
        </button>
      </section>

      {rest !== null && (
        <div className="glass strong" style={{ position: 'fixed', left: 0, right: 0, margin: '0 auto',
          bottom: 'calc(var(--safe-bottom) + 96px)', width: 'min(440px, calc(100% - 24px))', padding: 10,
          borderRadius: 24, zIndex: 40, animation: 'fade-in .25s ease both' }}>
          <div className="row between">
            <button className="btn btn-secondary btn-small" onClick={() => setRest(null)}>Rust overslaan</button>
            <span className="head" style={{ fontSize: 24, fontWeight: 750, fontVariantNumeric: 'tabular-nums' }}>{formatDuration(rest)}</span>
            <div className="row" style={{ gap: 6 }}>
              <button className="icon-btn" style={{ fontSize: 12, fontWeight: 700 }} onClick={() => setRest((r) => (r ?? 0) + 15)} aria-label="15 seconden erbij">+15</button>
              <button className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Hervatten' : 'Pauze'}>{paused ? '▶' : '❚❚'}</button>
            </div>
          </div>
        </div>
      )}
      <UitlegSheet open={uitleg} onClose={() => setUitleg(false)} />
    </div>
  )
}
