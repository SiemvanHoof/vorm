import { useEffect, useState } from 'react'
import { EXERCISE_BY_ID, MUSCLE_NAME, type Available, type Joint } from '../logic/exercises'
import { formatDuration, formatNumber } from '../logic/format'
import { parseDecimal } from '../logic/profile'
import { progress, type LoggedExercise, type LoggedSet, type SetType, type Workout } from '../logic/workout'
import { ExerciseSheet } from './ExerciseSheet'
import { ExerciseImage } from './ExerciseImage'
import { IconArrowDown, IconArrowUp, IconCheck, IconFlag, IconPencil } from './Icons'
import { RestTimer, type RestState } from './RestTimer'
import { Sheet } from './Sheet'

const typeColor: Record<SetType, string> = { WU: 'var(--warning)', WRK: 'var(--text)', DS: 'var(--accent)' }

function Delta({ now, prev }: { now: number | null; prev?: number }) {
  if (now === null || prev === undefined) return <span style={{ width: 14, flexShrink: 0 }} />
  if (now > prev) return <IconArrowUp size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
  if (now < prev) return <IconArrowDown size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
  return <span style={{ width: 14, flexShrink: 0 }} />
}

/** Trend t.o.v. vorige keer over alle werksets met een vorige waarde: +1 hoger, −1 lager, 0 gelijk/onbekend. */
function trend(sets: LoggedSet[], key: 'kg' | 'reps'): number {
  const prevKey = key === 'kg' ? 'prevKg' : 'prevReps'
  const pairs = sets.filter((x) => x.type === 'WRK' && x[key] !== null && x[prevKey] !== undefined)
  if (!pairs.length) return 0
  const diff = pairs.reduce((a, x) => a + (x[key]! - x[prevKey]!), 0)
  return Math.sign(diff)
}

function TrendIcon({ t }: { t: number }) {
  if (t > 0) return <IconArrowUp size={12} style={{ color: 'var(--done)' }} />
  if (t < 0) return <IconArrowDown size={12} style={{ color: 'var(--missed)' }} />
  return null
}

function NumIn({ value, onChange, placeholder, label, decimal }: { value: number | null; onChange: (v: number | null) => void; placeholder?: string; label: string; decimal?: boolean }) {
  const [txt, setTxt] = useState(value === null ? '' : String(value).replace('.', ','))
  useEffect(() => { setTxt(value === null ? '' : String(value).replace('.', ',')) }, [value])
  return (
    <input className="set-input" inputMode={decimal ? 'decimal' : 'numeric'} value={txt} placeholder={placeholder} aria-label={label}
      onChange={(e) => setTxt(e.target.value)} onBlur={() => onChange(parseDecimal(txt))} onFocus={(e) => e.target.select()} />
  )
}

export function UitlegSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="Wat betekent alles?" onClose={onClose}>
      <p className="eyebrow">Soort set (eerste kolom)</p>
      <dl className="def">
        <dt style={{ color: typeColor.WU }}>WU</dt>
        <dd><b>Warming-up.</b> Lichte set om in te komen: spieren en gewrichten opwarmen en de beweging oefenen. Telt níet mee voor je volume en je records.</dd>
        <dt>WRK</dt>
        <dd><b>Werkset.</b> De echte, zware set. Deze tellen mee voor je groei, je volume per spier en je persoonlijke records (PR's).</dd>
        <dt style={{ color: typeColor.DS }}>DS</dt>
        <dd><b>Dropset.</b> Direct na een werkset, zonder rust, het gewicht ~20–30% lichter maken en doorgaan. Extra prikkel voor de spier, kost weinig tijd. Optioneel: voeg je toe met '+ Dropset'.</dd>
      </dl>
      <p className="eyebrow">Kolommen</p>
      <dl className="def">
        <dt>KG</dt><dd>Het gewicht. Bij een halter: stang + schijven samen. Bij dumbbells: het gewicht van één dumbbell.</dd>
        <dt>REPS</dt><dd>Herhalingen: hoe vaak je de beweging achter elkaar doet.</dd>
        <dt>RPE</dt><dd>Hoe zwaar het voelde, 1–10. <b>10 min. het aantal herhalingen dat je nog had gekund.</b> RPE 10 = niks meer over, 9 = nog 1, 8 = nog 2, 7 = nog 3.</dd>
      </dl>
      <p className="eyebrow">Tekens</p>
      <dl className="def">
        <dt style={{ color: 'var(--success)' }}>↑</dt><dd>Meer dan vorige keer (gewicht of herhalingen). Zo groei je.</dd>
        <dt style={{ color: 'var(--accent)' }}>↓</dt><dd>Minder dan vorige keer. Eén keer is normaal; twee keer achter elkaar → de app stelt een stap lichter voor.</dd>
        <dt>◯</dt><dd>Tik als je de set gedaan hebt. De rust-timer start vanzelf.</dd>
      </dl>
      <p className="eyebrow">Hoe je sterker wordt</p>
      <p className="muted small">Haal je in álle werksets de bovenkant van het bereik (bijv. 10 herhalingen bij 6–10) zonder boven de doel-RPE te komen? Dan zet de app de volgende keer het gewicht hoger en begin je weer onderaan het bereik.</p>
    </Sheet>
  )
}

export function Logger({ workout, onChange, onFinish, onDiscard, available, injured, onSwapPlan }: {
  workout: Workout
  onChange: (w: Workout) => void
  onFinish: () => void
  onDiscard: () => void
  available: Available
  injured: Joint[]
  onSwapPlan: (index: number, id: string) => void
}) {
  const [now, setNow] = useState(Date.now())
  const [rest, setRest] = useState<RestState | null>(null)
  const [uitleg, setUitleg] = useState(false)
  const [info, setInfo] = useState<number | null>(null)
  const [finish, setFinish] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const [menu, setMenu] = useState(false)
  const [exMenu, setExMenu] = useState<number | null>(null)

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  const { done, total } = progress(workout)
  const pct = total ? Math.round((done / total) * 100) : 0

  const updateEx = (i: number, fn: (e: LoggedExercise) => LoggedExercise) =>
    onChange({ ...workout, exercises: workout.exercises.map((e, j) => (j === i ? fn(e) : e)) })
  const updateSet = (i: number, si: number, patch: Partial<LoggedSet>) =>
    updateEx(i, (e) => ({ ...e, sets: e.sets.map((s, k) => (k === si ? { ...s, ...patch } : s)) }))

  const nextUndone = () => {
    for (const e of workout.exercises) {
      const s = e.sets.findIndex((x) => !x.done)
      if (s >= 0) return `${EXERCISE_BY_ID[e.exerciseId].name}, set ${s + 1}`
    }
    return undefined
  }

  /** Voor de uitgeklapte timer: huidige oefening, sets klaar en tijd sinds de eerste afgevinkte set. */
  const restInfo = () => {
    const idx = workout.exercises.findIndex((e) => e.sets.some((x) => !x.done))
    const e = workout.exercises[idx >= 0 ? idx : workout.exercises.length - 1]
    if (!e) return undefined
    const first = Math.min(...e.sets.filter((x) => x.doneAt).map((x) => x.doneAt!))
    return { name: EXERCISE_BY_ID[e.exerciseId].name, done: e.sets.filter((x) => x.done).length, total: e.sets.length, since: Number.isFinite(first) ? first : undefined }
  }

  const toggle = (i: number, si: number) => {
    const s = workout.exercises[i].sets[si]
    const willBeDone = !s.done
    updateSet(i, si, { done: willBeDone, doneAt: willBeDone ? Date.now() : undefined })
    if (willBeDone && s.type !== 'DS') {
      const sec = s.type === 'WU' ? 60 : workout.exercises[i].restSec
      setRest({ endsAt: Date.now() + sec * 1000, pausedLeft: null, total: sec })
    }
  }

  const addSet = (i: number, type: SetType) => updateEx(i, (e) => {
    const lastWork = [...e.sets].reverse().find((s) => s.type !== 'WU')
    const kg = lastWork?.kg ?? null
    const set: LoggedSet = type === 'DS'
      ? { type, kg: kg !== null ? Math.round(kg * 0.75 * 2) / 2 : null, reps: null, rpe: null, done: false }
      : { type, kg, reps: lastWork?.reps ?? null, rpe: null, done: false }
    return { ...e, sets: [...e.sets, set] }
  })

  const currentIdx = workout.exercises.findIndex((e) => e.sets.some((x) => !x.done))
  const segs = workout.exercises.map((e) => e.sets.every((s) => s.done) ? 'done' : e.sets.some((s) => s.done) ? 'active' : '')

  return (
    <div className="screen" style={{ paddingBottom: 'calc(var(--safe-bottom) + 210px)' }}>
      <header className="stack" style={{ gap: 14 }}>
        <div className="row" style={{ gap: 12 }}>
          <button className="icon-btn" style={{ width: 48, height: 48 }} aria-label="Menu" onClick={() => setMenu(true)}>⋮</button>
          <div className="stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
            <h1 className="h-l" style={{ fontSize: 26 }}>{workout.session}</h1>
            <span className="muted small" style={{ fontVariantNumeric: 'tabular-nums' }}>{formatDuration((now - workout.startedAt) / 1000)} · {pct}%{workout.deload ? ' · deload' : ''}</span>
          </div>
          <button className="flag-btn" aria-label="Workout afronden" onClick={() => setFinish(true)}><IconFlag size={22} /></button>
        </div>
        <div className="segbar thin">{segs.map((c, k) => <span key={k} className={c} />)}</div>
      </header>

      {workout.exercises.map((e, i) => {
        const ex = EXERCISE_BY_ID[e.exerciseId]
        const allDone = e.sets.length > 0 && e.sets.every((x) => x.done)
        let workNo = 0
        return (
          <section key={i} className={`glass stack ex-card ${allDone ? 'is-done' : i === currentIdx ? 'is-current' : ''}`} style={{ gap: 12 }}>
            {(allDone || i === currentIdx) && (
              <div className="ex-strip">{allDone ? '✓ Klaar' : '⚡ Bezig'}</div>
            )}
            <div className="row" style={{ alignItems: 'flex-start' }}>
            <button className="row" onClick={() => setInfo(i)} style={{ flex: 1, background: 'none', border: 0, color: 'inherit', padding: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit' }}>
              <ExerciseImage id={e.exerciseId} size={64} />
              <span className="stack" style={{ gap: 2, flex: 1 }}>
                <span className="h-s">{ex.name}</span>
                <span className="faint small">{[...ex.primary, ...ex.secondary].map((m) => MUSCLE_NAME[m]).join(' · ')}</span>
                <span className="muted small">{e.reps.min}–{e.reps.max} reps · RPE {e.rpe.min}–{e.rpe.max} · rust {formatDuration(e.restSec)}</span>
              </span>
            </button>
            <button className="icon-btn" style={{ width: 36, height: 36, background: 'transparent', border: 0 }} aria-label={`Menu ${ex.name}`} onClick={() => setExMenu(i)}>⋮</button>
            </div>
            {e.advice && <p className="small muted" style={{ borderLeft: '2px solid var(--accent)', paddingLeft: 10 }}>{e.advice}</p>}
            <label className="note-pill">
              <IconPencil size={18} />
              <input placeholder="Notitie, bijv. stoelhoogte 4 of 'voelde sterk'" value={e.note}
                onChange={(ev) => updateEx(i, (x) => ({ ...x, note: ev.target.value }))} />
            </label>

            <div role="table" className="stack" style={{ gap: 6 }}>
              <div role="row" className="row faint small" style={{ fontWeight: 600, letterSpacing: '.06em', gap: 8 }}>
                <span style={{ width: 64 }}>SET</span>
                <span className="row" style={{ flex: 1, gap: 4 }}>KG <TrendIcon t={trend(e.sets, 'kg')} /></span>
                <span className="row" style={{ flex: 1, gap: 4 }}>REPS <TrendIcon t={trend(e.sets, 'reps')} /></span>
                <span style={{ width: 48 }}>RPE</span>
                <button className="icon-btn" style={{ width: 32, height: 32, fontSize: 14, fontWeight: 700 }} onClick={() => setUitleg(true)} aria-label="Uitleg over de kolommen">?</button>
              </div>
              {e.sets.map((s, si) => {
                const label = s.type === 'WRK' ? `${++workNo}` : s.type
                return (
                  <div role="row" key={si} className={`row set-row ${s.done ? 'done' : ''} ${i === currentIdx && si === e.sets.findIndex((x) => !x.done) ? 'next' : ''}`} style={{ gap: 8 }}>
                    <label className="set-type" style={{ color: typeColor[s.type] }} title="Soort set">
                      <span className="head">{s.type === 'WRK' ? label : ''}</span>
                      <select value={s.type} aria-label={`Soort set ${si + 1}`} onChange={(ev) => updateSet(i, si, { type: ev.target.value as SetType })}>
                        <option value="WU">WU · warming-up</option>
                        <option value="WRK">WRK · werkset</option>
                        <option value="DS">DS · dropset</option>
                      </select>
                      <span className="set-type-code">{s.type}</span>
                      <span aria-hidden className="faint" style={{ fontSize: 10 }}>⌄</span>
                    </label>
                    <span className="row" style={{ flex: 1, gap: 2 }}>
                      <NumIn value={s.kg} decimal label="Kilogram" placeholder={s.prevKg !== undefined ? formatNumber(s.prevKg, s.prevKg % 1 ? 1 : 0) : 'kg'} onChange={(v) => updateSet(i, si, { kg: v })} />
                      <Delta now={s.kg} prev={s.prevKg} />
                    </span>
                    <span className="row" style={{ flex: 1, gap: 2 }}>
                      <NumIn value={s.reps} label="Herhalingen" placeholder={s.prevReps !== undefined ? String(s.prevReps) : `${e.reps.min}–${e.reps.max}`} onChange={(v) => updateSet(i, si, { reps: v })} />
                      <Delta now={s.reps} prev={s.prevReps} />
                    </span>
                    <span style={{ width: 48 }}>
                      {s.type === 'WU' ? <span className="faint" style={{ paddingLeft: 10 }}>–</span>
                        : <NumIn value={s.rpe} decimal label="RPE" placeholder="–" onChange={(v) => updateSet(i, si, { rpe: v === null ? null : Math.min(10, Math.max(1, v)) })} />}
                    </span>
                    <button className={`check ${s.done ? 'on' : ''}`} aria-label={`Set ${si + 1} afvinken`} onClick={() => toggle(i, si)}>
                      {s.done && <IconCheck size={16} />}
                    </button>
                  </div>
                )
              })}
            </div>
            <div className="row small faint" style={{ gap: 10, flexWrap: 'wrap' }}>
              <span><b style={{ color: typeColor.WU }}>WU</b> warming-up</span>
              <span><b style={{ color: 'var(--text)' }}>WRK</b> werkset</span>
              <span><b style={{ color: typeColor.DS }}>DS</b> dropset</span>
            </div>
          </section>
        )
      })}

      <button className="btn btn-primary btn-block" onClick={() => setFinish(true)}><IconFlag size={18} /> Workout afronden</button>

      {rest && <RestTimer rest={rest} onChange={setRest} nextLabel={nextUndone()} info={restInfo()} />}
      <UitlegSheet open={uitleg} onClose={() => setUitleg(false)} />
      <Sheet open={exMenu !== null} title={exMenu !== null ? EXERCISE_BY_ID[workout.exercises[exMenu].exerciseId].name : ''} onClose={() => setExMenu(null)}>
        <button className="option" onClick={() => { if (exMenu !== null) addSet(exMenu, 'WRK'); setExMenu(null) }}>+ Werkset toevoegen</button>
        <button className="option" onClick={() => { if (exMenu !== null) addSet(exMenu, 'DS'); setExMenu(null) }}>+ Dropset toevoegen (direct ~25% lichter door)</button>
        <button className="option" onClick={() => { setInfo(exMenu); setExMenu(null) }}>Uitleg en wisselen voor een andere oefening</button>
      </Sheet>
      <Sheet open={menu} title={workout.session} onClose={() => setMenu(false)}>
        <button className="option" onClick={() => { setMenu(false); setUitleg(true) }}>Wat betekenen WU, WRK, DS en RPE?</button>
        <button className="option" onClick={() => { setMenu(false); setFinish(true) }}>Workout afronden of weggooien</button>
      </Sheet>
      <ExerciseSheet open={info !== null} onClose={() => setInfo(null)} exerciseId={info !== null ? workout.exercises[info].exerciseId : null}
        available={available} injured={injured}
        onSwap={(id) => {
          if (info === null) return
          updateEx(info, (e) => ({ ...e, exerciseId: id, advice: 'Nieuwe oefening: kies een gewicht waarmee je de onderkant van het bereik haalt met nog 2–3 herhalingen over.', sets: e.sets.map((s) => ({ ...s, kg: null, prevKg: undefined, prevReps: undefined, done: false })) }))
          onSwapPlan(info, id)
        }} />
      <Sheet open={finish} title="Workout afronden?" onClose={() => { setFinish(false); setConfirmDel(false) }}>
        <p className="muted">Je hebt {done} van de {total} sets afgevinkt. Alleen afgevinkte sets worden opgeslagen.</p>
        <button className="btn btn-primary btn-block" onClick={() => { setFinish(false); onFinish() }}>Afronden en opslaan</button>
        <button className="btn btn-secondary btn-block" style={confirmDel ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}
          onClick={() => { if (confirmDel) { setFinish(false); onDiscard() } else setConfirmDel(true) }}>
          {confirmDel ? 'Zeker weten? Tik nog een keer' : 'Workout weggooien'}
        </button>
      </Sheet>
    </div>
  )
}

