import type { DayLog } from '../../db'
import { formatNumber } from '../../logic/format'
import { isoDay, sleepAverage, SLEEP_ADVICE } from '../../logic/stats'
import { Chart } from '../Chart'

/** Slaap van de laatste 14 dagen, met het advies van 7–9 uur als groene band. */
export function SleepCard({ days }: { days: DayLog[] }) {
  const since = Date.now() - 14 * 86_400_000
  const s = days.filter((d) => d.sleepH !== undefined && Date.parse(d.date) > since)
  const avg = sleepAverage(days, isoDay(Date.now()))
  return (
    <section className="glass stack" style={{ gap: 10 }}>
      <div className="row between" style={{ alignItems: 'flex-end' }}>
        <div className="stack" style={{ gap: 4 }}>
          <p className="eyebrow">Slaap · 7 dagen</p>
          <p className="big-num">{avg !== null ? formatNumber(avg, 1) : '–'} <span className="muted small">uur</span></p>
        </div>
        {avg !== null && <span className="chip" style={{ whiteSpace: 'nowrap', flexShrink: 0, color: avg >= SLEEP_ADVICE.min ? 'var(--done)' : 'var(--current)' }}>{avg >= SLEEP_ADVICE.min ? 'Goed bezig' : 'Te weinig'}</span>}
      </div>
      {s.length > 0
        ? <Chart label="Slaap per nacht" bars={s.map((d) => ({ t: Date.parse(d.date), v: d.sleepH! }))} band={SLEEP_ADVICE} unit="u" decimals={0} height={140} />
        : <p className="muted small">Vul bovenaan in hoeveel je vannacht hebt geslapen.</p>}
      <p className="faint" style={{ fontSize: 12 }}>Groene band = {SLEEP_ADVICE.min}–{SLEEP_ADVICE.max} uur, het advies. Spieren herstellen en groeien vooral als je slaapt.</p>
    </section>
  )
}
