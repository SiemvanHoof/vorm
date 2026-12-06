import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { formatDuration } from '../logic/format'

export interface RestState { endsAt: number | null; pausedLeft: number | null; total: number }

export const restLeft = (r: RestState, now = Date.now()) =>
  r.pausedLeft !== null ? r.pausedLeft : r.endsAt ? Math.max(0, Math.ceil((r.endsAt - now) / 1000)) : 0

function beep() {
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator(); const g = ctx.createGain()
    o.frequency.value = 880; g.gain.value = 0.15
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25)
  } catch { /* geen geluid beschikbaar */ }
  navigator.vibrate?.([200, 100, 200])
}

/** Vaste rust-timer-balk onderaan, uitklapbaar. */
export function RestTimer({ rest, onChange, nextLabel }: { rest: RestState; onChange: (r: RestState | null) => void; nextLabel?: string }) {
  const [, tick] = useState(0)
  const [big, setBig] = useState(false)
  const fired = useRef(false)
  const left = restLeft(rest)

  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 250)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0 && rest.pausedLeft === null && !fired.current) { fired.current = true; beep(); setTimeout(() => onChange(null), 1500) }
  }, [left, rest.pausedLeft, onChange])

  const paused = rest.pausedLeft !== null
  const add15 = () => onChange(paused ? { ...rest, pausedLeft: rest.pausedLeft! + 15, total: rest.total + 15 } : { ...rest, endsAt: (rest.endsAt ?? Date.now()) + 15000, total: rest.total + 15 })
  const toggle = () => onChange(paused ? { ...rest, endsAt: Date.now() + rest.pausedLeft! * 1000, pausedLeft: null } : { ...rest, pausedLeft: left, endsAt: null })
  const pct = rest.total ? left / rest.total : 0
  const R = 92, C = 2 * Math.PI * R

  const controls = (
    <div className="row" style={{ gap: 6 }}>
      <button className="icon-btn" style={{ fontSize: 12, fontWeight: 700 }} onClick={add15} aria-label="15 seconden erbij">+15</button>
      <button className="icon-btn" onClick={toggle} aria-label={paused ? 'Hervatten' : 'Pauze'}>{paused ? '▶' : '❚❚'}</button>
    </div>
  )

  return createPortal(big ? (
    <div className="sheet-backdrop" style={{ alignItems: 'center' }} onClick={() => setBig(false)}>
      <div className="glass strong stack" style={{ width: 'min(360px, 90vw)', alignItems: 'center', gap: 18, padding: 28, borderRadius: 32, background: 'linear-gradient(180deg, #2a1214, #141011)' }} onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Rust</p>
        <div style={{ position: 'relative', width: 220, height: 220 }}>
          <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="10" />
            <circle cx="110" cy="110" r={R} fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset .25s linear' }} />
          </svg>
          <span className="head" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 56, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{formatDuration(left)}</span>
        </div>
        {nextLabel && <p className="muted small" style={{ textAlign: 'center' }}>Hierna: {nextLabel}</p>}
        {controls}
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-secondary btn-small" onClick={() => onChange(null)}>Rust overslaan</button>
          <button className="btn btn-secondary btn-small" onClick={() => setBig(false)}>Inklappen</button>
        </div>
      </div>
    </div>
  ) : (
    <div className="glass strong" style={{ position: 'fixed', left: 0, right: 0, margin: '0 auto', bottom: 'calc(var(--safe-bottom) + 96px)',
      width: 'min(440px, calc(100% - 24px))', padding: 10, borderRadius: 24, zIndex: 40, animation: 'fade-in .25s ease both', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: `${pct * 100}%`, background: 'var(--accent)', transition: 'width .25s linear' }} />
      <div className="row between">
        <button className="btn btn-secondary btn-small" onClick={() => onChange(null)}>Rust overslaan</button>
        <button onClick={() => setBig(true)} aria-label="Timer uitklappen"
          style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="head" style={{ fontSize: 24, fontWeight: 750, fontVariantNumeric: 'tabular-nums', opacity: paused ? 0.5 : 1 }}>{formatDuration(left)}</span>
          <span className="faint">⌃</span>
        </button>
        {controls}
      </div>
    </div>
  ), document.body)
}
