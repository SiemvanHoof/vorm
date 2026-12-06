import { useState } from 'react'
import { AFDELING_ORDER, FOODS, type Food } from '../data/foods'
import { isDisliked } from '../logic/menu'
import { ProductPhoto } from './ProductPhoto'

const norm = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Alle producten per categorie om af te vinken als 'lust ik niet', plus zelf iets toevoegen. */
export function DislikePicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState('')
  const [custom, setCustom] = useState('')
  const query = norm(q)

  const toggle = (f: Food) => {
    if (isDisliked(f, value)) {
      // Haal alles weg wat naar dit product verwijst
      const keys = new Set([norm(f.name), ...f.keywords.map(norm)])
      onChange(value.filter((v) => !keys.has(norm(v))))
    } else onChange([...value, f.name])
  }

  // Eigen woorden die bij geen enkel product horen (bijv. 'koriander')
  const own = value.filter((v) => !FOODS.some((f) => isDisliked(f, [v])))
  const count = FOODS.filter((f) => isDisliked(f, value)).length + own.length

  const groups = AFDELING_ORDER.map((afd) => ({
    afd,
    items: FOODS.filter((f) => f.afdeling === afd && (!query || norm(f.name).includes(query) || f.keywords.some((k) => norm(k).includes(query))))
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length)

  return (
    <div className="stack" style={{ gap: 14 }}>
      <input className="text-input" placeholder="Zoek een product…" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="faint small">{count === 0 ? 'Nog niks aangevinkt.' : `${count} aangevinkt: dit komt nooit in je menu.`}</p>

      {groups.map(({ afd, items }) => (
        <div key={afd} className="glass stack" style={{ gap: 2, padding: '10px 14px' }}>
          <p className="eyebrow" style={{ margin: '4px 0 6px' }}>{afd}</p>
          {items.map((f) => {
            const on = isDisliked(f, value)
            return (
              <button key={f.id} className="row" onClick={() => toggle(f)} aria-pressed={on}
                style={{ background: 'none', border: 0, color: 'inherit', padding: '6px 0', textAlign: 'left', cursor: 'pointer', font: 'inherit', minHeight: 44 }}>
                <span className={`check ${on ? 'on' : ''}`} style={{ width: 26, height: 26, flexShrink: 0, background: on ? 'var(--accent)' : undefined, borderColor: on ? 'var(--accent)' : undefined, color: '#fff' }}>{on && '✕'}</span>
                <ProductPhoto food={f.id} size={52} />
                <span className="stack" style={{ gap: 0, flex: 1 }}>
                  <span style={{ textDecoration: on ? 'line-through' : undefined, opacity: on ? 0.6 : 1 }}>{f.name.charAt(0).toUpperCase() + f.name.slice(1)}</span>
                  <span className="faint" style={{ fontSize: 12 }}>{f.jumbo}</span>
                </span>
              </button>
            )
          })}
        </div>
      ))}
      {groups.length === 0 && <p className="muted small">Niks gevonden. Voeg het hieronder zelf toe.</p>}

      <div className="glass stack" style={{ gap: 10, padding: 14 }}>
        <p className="eyebrow">Iets anders?</p>
        <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); const t = custom.trim().toLowerCase(); if (t && !value.includes(t)) onChange([...value, t]); setCustom('') }}>
          <input className="text-input" placeholder="Bijv. koriander" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="btn btn-primary btn-small" type="submit" disabled={!custom.trim()}>Voeg toe</button>
        </form>
        {own.length > 0 && (
          <div className="chips">
            {own.map((v) => (
              <button key={v} className="chip chip-btn on" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`${v} verwijderen`}>{v} ✕</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
