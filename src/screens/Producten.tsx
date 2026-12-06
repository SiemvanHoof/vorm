import { useMemo, useState } from 'react'
import { AFDELING_ORDER, FOOD, FOODS, type Afdeling } from '../data/foods'
import { RECIPES } from '../data/recipes'
import { ProductArt } from '../components/ProductArt'
import { usePhotoProgress, usePhotos } from '../state/photos'
import { Sheet } from '../components/Sheet'
import { formatNumber } from '../logic/format'
import { isDisliked } from '../logic/menu'

const norm = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Alle producten visueel, per afdeling, met details per product. */
export function Producten({ dislikes, onDislikes }: { dislikes: string[]; onDislikes: (v: string[]) => void }) {
  const [q, setQ] = useState('')
  const [afd, setAfd] = useState<Afdeling | 'alle'>('alle')
  const [open, setOpen] = useState<string | null>(null)

  const usedIn = useMemo(() => {
    const m: Record<string, number> = {}
    for (const r of RECIPES) for (const id of new Set(r.ingredients.map((i) => i.food))) m[id] = (m[id] ?? 0) + 1
    return m
  }, [])

  const query = norm(q)
  const groups = AFDELING_ORDER.filter((a) => afd === 'alle' || a === afd).map((a) => ({
    afd: a,
    items: FOODS.filter((f) => f.afdeling === a && (!query || norm(f.name).includes(query) || norm(f.jumbo).includes(query)))
      .sort((x, y) => x.name.localeCompare(y.name)),
  })).filter((g) => g.items.length)

  const f = open ? FOOD[open] : null
  const photos = usePhotos()
  const progress = usePhotoProgress()
  const credit = f ? photos[f.id] : undefined
  const disliked = f ? isDisliked(f, dislikes) : false

  return (
    <div className="stack" style={{ gap: 14 }}>
      {progress.running && (
        <div className="glass stack" style={{ gap: 8, padding: 12 }}>
          <p className="small">Foto's van echte producten ophalen… {progress.done} van {progress.total}</p>
          <div className="progress"><span style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>
          <p className="faint" style={{ fontSize: 11 }}>Dit gebeurt één keer en gaat door zolang de app open is. Daarna staan ze op je telefoon.</p>
        </div>
      )}
      <input className="text-input" placeholder={`Zoek in ${FOODS.length} producten…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="hscroll" style={{ gap: 8 }}>
        {(['alle', ...AFDELING_ORDER] as const).map((a) => (
          <button key={a} className={`chip chip-btn ${afd === a ? 'on' : ''}`} onClick={() => setAfd(a)} style={{ whiteSpace: 'nowrap' }}>
            {a === 'alle' ? 'Alles' : a}
          </button>
        ))}
      </div>

      {groups.map((g) => (
        <section key={g.afd} className="stack" style={{ gap: 10 }}>
          <p className="eyebrow">{g.afd} <span className="faint">· {g.items.length}</span></p>
          <div className="product-grid">
            {g.items.map((p) => (
              <button key={p.id} className="product-tile" onClick={() => setOpen(p.id)}>
                <div className="product-art-fill"><ProductArt food={p.id} fluid /></div>
                <span className="small" style={{ lineHeight: 1.2, opacity: isDisliked(p, dislikes) ? 0.45 : 1, textDecoration: isDisliked(p, dislikes) ? 'line-through' : undefined }}>{cap(p.name)}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {groups.length === 0 && <p className="muted">Niks gevonden.</p>}

      <Sheet open={!!f} title={f ? cap(f.name) : ''} onClose={() => setOpen(null)}>
        {f && <>
          <div style={{ display: 'grid', placeItems: 'center' }}><div className="product-art-fill" style={{ width: 'min(240px, 70vw)' }}><ProductArt food={f.id} fluid /></div></div>
          {credit && <p className="faint" style={{ textAlign: 'center', fontSize: 11, marginTop: -6 }}>Foto: {credit.artist} · <a href={credit.page} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{credit.license}, {credit.source === 'off' ? 'Open Food Facts' : 'Wikimedia Commons'}</a></p>}
          <p className="muted" style={{ textAlign: 'center' }}>{f.jumbo}</p>
          <div className="glass" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: 14, textAlign: 'center' }}>
            {[['kcal', f.kcal], ['eiwit', f.p], ['koolh.', f.c], ['vet', f.f]].map(([l, v]) => (
              <div key={l as string}><p className="head" style={{ fontWeight: 750, fontSize: 18 }}>{formatNumber(v as number, (v as number) % 1 ? 1 : 0)}{l === 'kcal' ? '' : ' g'}</p><p className="faint small">{l}</p></div>
            ))}
          </div>
          <p className="faint small" style={{ textAlign: 'center', marginTop: -6 }}>per 100 g{f.unit ? ` · 1 ${f.unit.name} ≈ ${f.unit.g} g` : ''}</p>
          {f.allergens.length > 0 && <div className="chips">{f.allergens.map((a) => <span key={a} className="chip" style={{ borderColor: 'rgba(242,184,75,.5)' }}>Bevat: {a}</span>)}</div>}
          <p className="muted small">{usedIn[f.id] ? `Zit in ${usedIn[f.id]} ${usedIn[f.id] === 1 ? 'recept' : 'recepten'}.` : 'Wordt gebruikt als aanvulling.'}{f.pantry ? ' Staat meestal in de voorraadkast.' : ''}</p>
          <button className={`btn btn-block ${disliked ? 'btn-primary' : 'btn-secondary'}`} onClick={() => {
            if (disliked) {
              const keys = new Set([norm(f.name), ...f.keywords.map(norm)])
              onDislikes(dislikes.filter((d) => !keys.has(norm(d))))
            } else onDislikes([...dislikes, f.name])
          }}>{disliked ? '✓ Op je "lust ik niet"-lijst (tik om weg te halen)' : 'Lust ik niet'}</button>
        </>}
      </Sheet>
    </div>
  )
}
