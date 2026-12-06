import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Uitschuifpaneel van onderen, voor uitleg en extra opties. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="row between">
          <h2 className="h-m">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Sluiten">✕</button>
        </div>
        <div className="stack" style={{ gap: 14, marginTop: 8 }}>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
