import { useEffect, useMemo, useState } from 'react'
import { FOOD } from '../data/foods'
import { RECIPE } from '../data/recipes'
import { IconBeer } from '../components/Icons'
import { ProductArt } from '../components/ProductArt'
import { Sheet } from '../components/Sheet'
import { DEFAULT_DRINK_KCAL, drinksKcal, type DrinkType } from '../logic/alcohol'
import { formatNumber } from '../logic/format'
import { OUT_CHECKLIST, cutBadge, type Counts } from '../logic/goingOut'
import { addDays, dayMacros, macrosOf, swapOptions } from '../logic/menu'
import { WEEKDAYS, WEEKDAYS_LONG, type Profile, type Weekday } from '../logic/profile'
import { shareText } from '../logic/shopping'
import type { Nutrition } from '../state/useNutrition'

const MEAL_LABEL = { ontbijt: 'Ontbijt', lunch: 'Lunch', avond: 'Avondeten', tussendoor: 'Tussendoor' } as const
export const DRINK_LABEL: Record<DrinkType, string> = { bier: 'Bier (25 cl)', wijn: 'Wijn', mix: 'Mixdrankje', shot: 'Shotje' }
const r = (n: number) => formatNumber(Math.round(n))

/** Hoeveelheid zoals je hem in de keuken afmeet: stuks, tl/el voor kruiden, anders gram of ml. */
export function displayAmount(food: string, g: number): string {
  const f = FOOD[food]
  if (f.unit) { const n = Math.max(1, Math.round(g / f.unit.g)); return `${n} ${n === 1 ? f.unit.name : f.unit.plural}` }
  if (f.measure) { const n = Math.max(1, Math.round(g / f.measure.g)); return `${n} ${n === 1 ? f.measure.name : f.measure.plural}` }
  return `${formatNumber(g)} ${food === 'melk' || food === 'sojadrink' ? 'ml' : 'g'}`
}

export function DrinkCounter({ value, onChange }: { value: Counts; onChange: (c: Counts) => void }) {
  return (
    <div className="stack" style={{ gap: 8 }}>
      {(Object.keys(DRINK_LABEL) as DrinkType[]).map((t) => (
        <div key={t} className="row between">
          <span>{DRINK_LABEL[t]} <span className="faint small">· {DEFAULT_DRINK_KCAL[t]} kcal</span></span>
          <div className="row" style={{ gap: 10 }}>
            <button className="icon-btn" aria-label={`${DRINK_LABEL[t]} minder`} onClick={() => onChange({ ...value, [t]: Math.max(0, (value[t] ?? 0) - 1) })}>−</button>
            <span className="head" style={{ minWidth: 28, textAlign: 'center', fontWeight: 750, fontSize: 20 }}>{value[t] ?? 0}</span>
            <button className="icon-btn" aria-label={`${DRINK_LABEL[t]} meer`} onClick={() => onChange({ ...value, [t]: (value[t] ?? 0) + 1 })}>+</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Voeding({ profile, n }: { profile: Profile; n: Nutrition }) {
  const [weekOffset, setWeekOffset] = useState(0)
  const monday = weekOffset ? n.nextMonday : n.thisMonday
  const todayIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  const [dayIdx, setDayIdx] = useState(() => (new Date().getDay() + 6) % 7)
  const [openMeal, setOpenMeal] = useState<number | null>(null)
  const [swapFor, setSwapFor] = useState<number | null>(null)
  const [shopOpen, setShopOpen] = useState(false)
  const [outOpen, setOutOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => { n.seedWeek(monday) }, [monday, n])
  const w = useMemo(() => n.week(monday), [n, monday])
  if (!w || !n.target) return null

  const date = addDays(monday, dayIdx)
  const isSchool = (profile.schoolDays ?? []).includes(dayIdx as Weekday)
  const isWork = (profile.workDays ?? []).includes(dayIdx as Weekday)
  const busy = isSchool || isWork
  const day = w.days[dayIdx]
  const base = w.base[dayIdx]
  // Herinnering: wat moet vanavond al klaar voor morgen? (zondag → maandag van de week erna)
  const nextIdx = (dayIdx + 1) % 7
  const nextBusy = (profile.schoolDays ?? []).includes(nextIdx as Weekday) || (profile.workDays ?? []).includes(nextIdx as Weekday)
  const nextDay = dayIdx < 6 ? w.days[dayIdx + 1] : (nextBusy ? n.week(addDays(monday, 7))?.days[0] : undefined)
  const prepTonight = nextBusy && nextDay ? nextDay.meals.filter((m) => RECIPE[m.recipeId].prep).map((m) => RECIPE[m.recipeId].name) : []
  const m = dayMacros(day)
  const cut = n.cuts[date] ?? 0
  const out = n.outPlan[date]
  const snap = n.shopping[monday]

  const options = swapFor !== null && n.filters ? swapOptions(base, swapFor, n.slots, n.target, n.filters, n.ctxFor(dayIdx)) : []

  const share = async () => {
    if (!snap) return
    const text = shareText(snap.groups, `Boodschappen week van ${new Date(monday).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}`)
    try {
      if (navigator.share) await navigator.share({ text })
      else { await navigator.clipboard.writeText(text); setCopied(true) }
    } catch { /* gebruiker annuleerde */ }
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 8 }}>
        {['Deze week', 'Volgende week'].map((l, i) => (
          <button key={l} className={`chip chip-btn ${weekOffset === i ? 'on' : ''}`} onClick={() => setWeekOffset(i)}>{l}</button>
        ))}
      </div>

      <div className="days" style={{ gap: 4 }}>
        {WEEKDAYS.map((d, i) => {
          const iso = addDays(monday, i)
          return (
            <button key={d} className={`chip chip-btn ${i === dayIdx ? 'on' : ''}`} onClick={() => setDayIdx(i)}
              style={{ flexDirection: 'column', gap: 0, minHeight: 52, padding: 0, borderColor: iso === todayIso && i !== dayIdx ? 'rgba(255,255,255,.4)' : undefined }}>
              <span>{d}</span>
              <span style={{ height: 14, display: 'grid', placeItems: 'center' }}>{n.outPlan[iso] ? <IconBeer size={12} /> : (n.cuts[iso] ? <span style={{ fontSize: 10, color: 'var(--warning)' }}>−</span> : null)}</span>
            </button>
          )
        })}
      </div>

      <section className="glass stack" style={{ gap: 10 }}>
        <div className="row between">
          <span className="row" style={{ gap: 8 }}>
            <h3 className="h-s" style={{ textTransform: 'capitalize' }}>{WEEKDAYS_LONG[dayIdx]}</h3>
            {isSchool && <span className="chip" style={{ minHeight: 24, fontSize: 12 }}>School</span>}
            {isWork && <span className="chip" style={{ minHeight: 24, fontSize: 12 }}>Werk</span>}
          </span>
          <button className="chip chip-btn" style={{ whiteSpace: 'nowrap' }} onClick={() => setOutOpen(true)}><IconBeer size={14} /> {out ? 'Uitgaan ✓' : 'Uitgaan'}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {[['kcal', r(m.kcal), `doel ${r(n.target.kcal - cut)}`], ['eiwit', `${r(m.p)} g`, `doel ${r(n.target.protein)} g`], ['kh / vet', `${r(m.c)} / ${r(m.f)}`, 'gram']].map(([l, v, d]) => (
            <div key={l}><p className="faint small">{l}</p><p className="head" style={{ fontSize: 20, fontWeight: 750, whiteSpace: 'nowrap' }}>{v}</p><p className="faint small">{d}</p></div>
          ))}
        </div>
        {prepTonight.length > 0 && <p className="info-box">🌙 Vanavond alvast klaarmaken voor morgen: <b>{prepTonight.join(', ')}</b></p>}
        {busy && <p className="small muted">Druk dagje: snel ontbijt (max. ± {profile.busyBreakfastMax ?? 5} min), lunch en tussendoor om mee te nemen.</p>}
        {cut > 0 && <p className="info-box">Na het uitgaan: ± {r(cut)} kcal minder via iets kleinere porties (zie de labels). Je eiwit blijft gelijk en je slaat geen maaltijd over.</p>}
        {out && <div className="stack" style={{ gap: 6 }}>
          <p className="small muted">Verwacht: {Object.entries(out.actual ?? out.expected).filter(([, v]) => v).map(([k, v]) => `${v}× ${DRINK_LABEL[k as DrinkType].toLowerCase()}`).join(', ') || 'geen drankjes'} (± {r(drinksKcal(out.actual ?? out.expected))} kcal)</p>
          <p className="eyebrow" style={{ marginTop: 4 }}>Checklist</p>
          {OUT_CHECKLIST.map((c) => <p key={c} className="small">✓ {c}</p>)}
        </div>}
      </section>

      {day.meals.map((meal, idx) => {
        const recipe = RECIPE[meal.recipeId]
        const mm = macrosOf(meal.ingredients)
        const open = openMeal === idx
        return (
          <section key={idx} className="glass stack" style={{ gap: 10 }}>
            <button onClick={() => setOpenMeal(open ? null : idx)} className="row between" style={{ background: 'none', border: 0, color: 'inherit', padding: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit' }}>
              <span className="stack" style={{ gap: 2 }}>
                <span className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <span className="eyebrow">{MEAL_LABEL[meal.type]} · {recipe.minutes} min</span>
                  {busy && recipe.togo && meal.type !== 'avond' && <span className="chip" style={{ minHeight: 20, fontSize: 11, borderColor: 'rgba(60,207,122,.5)' }}>Meenemen</span>}
                  {busy && recipe.prep && <span className="chip" style={{ minHeight: 20, fontSize: 11, borderColor: 'rgba(255,209,102,.5)' }}>Avond ervoor</span>}
                </span>
                <span className="h-s">{recipe.name}</span>
                <span className="faint small">{r(mm.kcal)} kcal · {r(mm.p)} g eiwit</span>
              </span>
              <span className="faint">{open ? '⌃' : '⌄'}</span>
            </button>
            <div className="stack" style={{ gap: 6 }}>
              {meal.ingredients.map((i, k) => {
                const f = FOOD[i.food]; const badge = cutBadge(i)
                const amount = displayAmount(i.food, i.g)
                return (
                  <div key={k} className="row between small" style={{ gap: 10 }}>
                    <ProductArt food={i.food} size={48} />
                    <span style={{ flex: 1 }}>{f.name}{i.extra && <span className="chip" style={{ minHeight: 20, fontSize: 11, marginLeft: 6 }}>extra</span>}
                      {i.replaced && <span className="faint"> (i.p.v. {i.replaced})</span>}{open && <span className="faint" style={{ display: 'block', fontSize: 12 }}>{f.jumbo}</span>}</span>
                    {badge && <span className="chip" style={{ minHeight: 22, fontSize: 11, color: 'var(--warning)', borderColor: 'rgba(255,209,102,.4)' }}>{badge}</span>}
                    <span className="muted" style={{ minWidth: 64, textAlign: 'right' }}>{amount}</span>
                  </div>
                )
              })}
            </div>
            {open && <ol className="small muted" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
            <button className="btn btn-secondary btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setSwapFor(idx)}>Ander gerecht</button>
          </section>
        )
      })}

      <button className="btn btn-primary" onClick={() => { if (!snap) n.makeShopping(monday); setShopOpen(true) }}>Boodschappenlijst {weekOffset ? 'volgende week' : 'deze week'}</button>
      <p className="faint small" style={{ textAlign: 'center' }}>Voedingswaarden: richtwaarden op basis van NEVO-online (RIVM). Producten: Jumbo-huismerk.</p>

      <Sheet open={swapFor !== null} title="Ander gerecht" onClose={() => setSwapFor(null)}>
        <p className="muted small">Alleen gerechten waarmee je dag binnen je doel blijft (±5% kcal, ±10 g eiwit). De andere gerechten van vandaag blijven staan; hun porties passen zich automatisch aan.</p>
        {options.length === 0 && <p className="muted">Geen ander gerecht past op dit moment binnen je doel.</p>}
        {options.map((id) => (
          <button key={id} className="option" onClick={() => { n.setSwap(base, swapFor!, id); setSwapFor(null) }}>
            <span className="stack" style={{ gap: 2 }}>
              <span style={{ fontWeight: 600 }}>{RECIPE[id].name}</span>
              <span className="muted small">{RECIPE[id].minutes} min</span>
            </span>
          </button>
        ))}
      </Sheet>

      <Sheet open={outOpen} title={`Uitgaan op ${WEEKDAYS_LONG[dayIdx]}`} onClose={() => setOutOpen(false)}>
        <p className="muted small">Plan vooraf hoeveel je verwacht te drinken. De dagen erna worden een paar porties iets kleiner (max. ± 300 kcal per dag). Eiwit blijft gelijk.</p>
        <DrinkCounter value={out?.actual ?? out?.expected ?? {}} onChange={(c) => n.setOut(date, out?.actual ? { ...out, actual: c } : { expected: c })} />
        {out && <button className="btn btn-secondary btn-block" onClick={() => { n.setOut(date, null); setOutOpen(false) }}>Toch niet uitgaan</button>}
        <button className="btn btn-primary btn-block" onClick={() => { if (!out) n.setOut(date, { expected: {} }); setOutOpen(false) }}>Klaar</button>
      </Sheet>

      <Sheet open={shopOpen} title="Boodschappenlijst" onClose={() => { setShopOpen(false); setCopied(false) }}>
        {snap && <>
          <p className="muted small">Week van {new Date(monday).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })} · gemaakt op {new Date(snap.createdAt).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'short' })}. Geplande uitgaansavonden zijn al meegerekend (kleinere porties).</p>
          {n.menuChangedAt > snap.createdAt && <p className="info-box">Je hebt na het maken van deze lijst gerechten gewisseld. Tik op 'Opnieuw maken' als de boodschappen nog niet gedaan zijn.</p>}
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-primary btn-small" onClick={share}>Delen</button>
            <button className="btn btn-secondary btn-small" onClick={() => n.makeShopping(monday)}>Opnieuw maken</button>
          </div>
          {copied && <p className="small" style={{ color: 'var(--success)' }}>Gekopieerd, plak hem in WhatsApp.</p>}
          {snap.groups.map((g) => (
            <div key={g.afdeling} className="stack" style={{ gap: 6 }}>
              <p className="eyebrow" style={{ marginTop: 8 }}>{g.afdeling}</p>
              {g.items.map((i) => {
                const on = snap.checked.includes(i.food)
                return (
                  <button key={i.food} className="row" onClick={() => n.toggleChecked(monday, i.food)}
                    style={{ background: 'none', border: 0, color: 'inherit', padding: '4px 0', textAlign: 'left', cursor: 'pointer', font: 'inherit', minHeight: 44, opacity: on ? 0.45 : 1 }}>
                    <span className={`check ${on ? 'on' : ''}`} style={{ width: 26, height: 26 }}>{on && '✓'}</span>
                    <ProductArt food={i.food} size={52} />
                    <span className="stack" style={{ gap: 0, flex: 1 }}>
                      <span style={{ textDecoration: on ? 'line-through' : undefined }}>{i.product}</span>
                    </span>
                    <span className="muted small">{i.label}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </>}
      </Sheet>
    </div>
  )
}
