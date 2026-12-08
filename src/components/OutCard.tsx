import { useState } from 'react'
import { getSetting, setSetting } from '../db'
import { drinksKcal, totalDrinks } from '../logic/alcohol'
import { formatNumber } from '../logic/format'
import { OUT_CHECKLIST, TRIMBOS_URL, isHighDrinking, type Counts } from '../logic/goingOut'
import type { Nutrition } from '../state/useNutrition'
import { DrinkCounter } from '../screens/Voeding'
import { IconBeer } from './Icons'
import { Sheet } from './Sheet'

/** Datum van 'vanavond': tot 6 uur 's ochtends telt nog als de avond ervoor. */
function tonight(): string {
  const d = new Date(Date.now() - 6 * 3600_000)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function OutCard({ n }: { n: Nutrition }) {
  const [open, setOpen] = useState(false)
  const [info, setInfo] = useState(false)
  const date = tonight()
  const entry = n.outPlan[date]
  const counts: Counts = entry?.actual ?? {}
  const total = totalDrinks(counts)

  const update = async (c: Counts) => {
    n.setOut(date, { expected: entry?.expected ?? {}, actual: c })
    if (isHighDrinking(c) && !(await getSetting('trimbosShown', false))) { setInfo(true); setSetting('trimbosShown', true) }
  }

  return (
    <>
      <button className="glass row between" onClick={() => setOpen(true)}
        style={{ color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', padding: 16, width: '100%' }}>
        <span className="row" style={{ gap: 12 }}>
          <span className="badge" style={{ width: 44, height: 44, borderRadius: 14, display: 'grid', placeItems: 'center', background: 'rgba(255,122,26,.15)', color: 'var(--accent)' }}><IconBeer /></span>
          <span className="stack" style={{ gap: 2 }}>
            <span style={{ fontWeight: 650 }}>{entry ? 'Uitgaan vanavond' : 'Uitgaan'}</span>
            <span className="muted small">{total ? `${total} drankjes gelogd · ± ${formatNumber(drinksKcal(counts))} kcal` : entry ? 'Tik om je drankjes bij te houden' : 'Drankjes loggen met + en −'}</span>
          </span>
        </span>
        <span className="faint">›</span>
      </button>

      <Sheet open={open} title="Drankjes vanavond" onClose={() => setOpen(false)}>
        <p className="muted small">Tel mee wat je echt drinkt. Daarna worden de porties op de dag(en) erna een beetje kleiner. Eiwit blijft gelijk, en je slaat nooit een maaltijd over.</p>
        <DrinkCounter value={counts} onChange={update} />
        <p className="eyebrow" style={{ marginTop: 6 }}>Checklist</p>
        {OUT_CHECKLIST.map((c) => <p key={c} className="small">✓ {c}</p>)}
        <button className="btn btn-primary btn-block" onClick={() => setOpen(false)}>Klaar</button>
      </Sheet>

      <Sheet open={info} title="Even ter info" onClose={() => setInfo(false)}>
        <p className="muted">Je hebt vanavond meer dan 10 drankjes gelogd. Dat is flink wat meer dan je had opgegeven. Wil je meer weten over alcohol en wat het met je lichaam en je herstel doet? Het Trimbos-instituut heeft er neutrale, betrouwbare informatie over.</p>
        <a className="btn btn-secondary btn-block" href={TRIMBOS_URL} target="_blank" rel="noreferrer">Naar Trimbos.nl</a>
        <button className="btn btn-primary btn-block" onClick={() => setInfo(false)}>Oké</button>
      </Sheet>
    </>
  )
}
