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
export function RestTimer({ rest, onChange, nextLabel, info }: { rest: RestState; onChange: (r: RestState | null) => void; nextLabel?: string; info?: { name: string; done: number; total: number; since?: number } }) {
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
        {info && (
          <div className="stack" style={{ alignItems: 'center', gap: 8 }}>
            <p className="h-s">{info.name}</p>
            <div className="row" style={{ gap: 22 }}>
              <div style={{ textAlign: 'center' }}><p className="head" style={{ fontSize: 22, fontWeight: 750 }}>{info.done}/{info.total}</p><p className="faint small">sets</p></div>
              {info.since && <div style={{ textAlign: 'center' }}><p className="head" style={{ fontSize: 22, fontWeight: 750, fontVariantNumeric: 'tabular-nums' }}>{formatDuration((Date.now() - info.since) / 1000)}</p><p className="faint small">oefening</p></div>}
            </div>
          </div>
        )}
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
    <div className="rest-bar">
      <div className="rest-bar-progress" style={{ width: `${pct * 100}%` }} />
      <button className="text-btn" onClick={() => onChange(null)}>Rust overslaan</button>
      <span className="head rest-time" style={{ opacity: paused ? 0.5 : 1 }}>{formatDuration(left)}</span>
      <button className="text-btn" onClick={add15} aria-label="15 seconden erbij">+15 sec</button>
      <span style={{ flex: 1 }} />
      <button className="round-btn" onClick={toggle} aria-label={paused ? 'Hervatten' : 'Pauze'}>{paused ? '▶' : '❚❚'}</button>
      <button className="round-btn" onClick={() => setBig(true)} aria-label="Timer uitklappen">▲</button>
    </div>
  ), document.body)
}
