import { useRef, useState } from 'react'
import type { ProgressPhoto } from '../../db'
import { isoDay } from '../../logic/stats'
import { Sheet } from '../Sheet'

/** Foto verkleinen tot max. 900 px en als JPEG opslaan, zodat je opslag niet volloopt. */
async function shrink(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = url })
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.8)
  } finally { URL.revokeObjectURL(url) }
}

/** Voortgangsfoto's: alleen op je telefoon, met eerste en laatste naast elkaar. */
export function PhotosCard({ photos, onAdd, onDelete }: { photos: ProgressPhoto[]; onAdd: (p: ProgressPhoto) => void; onDelete: (id: number) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [view, setView] = useState<ProgressPhoto | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const date = (d: string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })
  const first = photos[0], last = photos[photos.length - 1]

  const pick = async (f: File | undefined) => {
    if (!f) return
    setBusy(true)
    try { onAdd({ date: isoDay(Date.now()), dataUrl: await shrink(f) }) } finally { setBusy(false); if (input.current) input.current.value = '' }
  }

  return (
    <section className="glass stack" style={{ gap: 10 }}>
      <p className="eyebrow">Voortgangsfoto's</p>
      <p className="faint" style={{ fontSize: 12 }}>Ze blijven alleen op je telefoon en gaan nergens heen. Tip: elke keer dezelfde plek, hetzelfde licht en 's ochtends.</p>
      {first && last && first !== last && (
        <div className="row" style={{ gap: 8 }}>
          {[first, last].map((p, i) => (
            <button key={p.id} className="photo-tile" style={{ flex: 1 }} onClick={() => setView(p)}>
              <img src={p.dataUrl} alt={`Foto van ${date(p.date)}`} />
              <span>{i === 0 ? 'Start' : 'Nu'} · {date(p.date)}</span>
            </button>
          ))}
        </div>
      )}
      {photos.length > 0 && (
        <div className="hscroll" style={{ gap: 8 }}>
          {[...photos].reverse().map((p) => (
            <button key={p.id} className="photo-tile" style={{ width: 84 }} onClick={() => setView(p)}><img src={p.dataUrl} alt={`Foto van ${date(p.date)}`} /></button>
          ))}
        </div>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      <button className="btn btn-secondary btn-block" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Even verkleinen…' : '+ Foto toevoegen'}</button>

      <Sheet open={!!view} title={view ? date(view.date) : ''} onClose={() => { setView(null); setConfirm(false) }}>
        {view && <img src={view.dataUrl} alt="" style={{ width: '100%', borderRadius: 18, display: 'block' }} />}
        <button className="btn btn-secondary btn-block" style={confirm ? { borderColor: 'var(--danger)', color: 'var(--danger)' } : undefined}
          onClick={() => { if (!confirm) { setConfirm(true); return } if (view?.id) onDelete(view.id); setView(null); setConfirm(false) }}>
          {confirm ? 'Zeker weten? Tik nog een keer' : 'Foto verwijderen'}
        </button>
      </Sheet>
    </section>
  )
}
