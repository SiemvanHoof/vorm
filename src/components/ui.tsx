import type { ReactNode } from 'react'

export function ScreenHeader({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <header className="row between" style={{ alignItems: 'flex-end', marginBottom: 4 }}>
      <div className="stack" style={{ gap: 4 }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="h-l">{title}</h1>
      </div>
      {right}
    </header>
  )
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="glass empty">
      <div className="badge">{icon}</div>
      <h2 className="h-m">{title}</h2>
      <p className="muted small" style={{ maxWidth: 280 }}>{text}</p>
    </div>
  )
}

export function SegBar({ total, done, active }: { total: number; done: number; active?: boolean }) {
  return (
    <div className="segbar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? 'done' : i === done && active ? 'active' : ''} />
      ))}
    </div>
  )
}

export function StatCard({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="glass" style={{ width: 140, padding: 16 }}>
      <p className="faint small">{label}</p>
      <p className="head" style={{ fontSize: 26, fontWeight: 750, marginTop: 6 }}>
        {value}{unit && <span className="muted" style={{ fontSize: 14, marginLeft: 4 }}>{unit}</span>}
      </p>
    </div>
  )
}
