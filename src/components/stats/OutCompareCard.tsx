import { formatNumber } from '../../logic/format'
import type { OutPlan } from '../../logic/goingOut'
import { outComparison, planWeek, OUT_COMPARE_WEEKS } from '../../logic/stats'
import type { WeighIn } from '../../logic/tracking'

/** Na 4 weken: hoe verandert je gewicht in weken mét uitgaan tegenover weken zonder. */
export function OutCompareCard({ weighIns, outPlan, planStart }: { weighIns: WeighIn[]; outPlan: OutPlan; planStart: number }) {
  const c = outComparison(weighIns, outPlan, planStart, Date.now())
  const kg = (n: number) => `${n >= 0 ? '+' : '−'}${formatNumber(Math.abs(n), 2)} kg`
  return (
    <section className="glass stack" style={{ gap: 10 }}>
      <p className="eyebrow">Uitgaan en je gewicht</p>
      {!c
        ? <p className="muted small">Na {OUT_COMPARE_WEEKS} weken met genoeg wegingen zie je hier of je gewicht anders verandert in weken dat je uitgaat. Je zit nu in week {planWeek(planStart, Date.now())}.</p>
        : <>
            <div className="row" style={{ gap: 10 }}>
              <div className="glass stack" style={{ flex: 1, gap: 4, padding: 14 }}><span className="muted small">Weken mét uitgaan</span><b className="h-m">{kg(c.withOut)}</b><span className="faint" style={{ fontSize: 12 }}>gemiddeld per week · {c.nWith} {c.nWith === 1 ? 'week' : 'weken'}</span></div>
              <div className="glass stack" style={{ flex: 1, gap: 4, padding: 14 }}><span className="muted small">Weken zonder</span><b className="h-m">{kg(c.without)}</b><span className="faint" style={{ fontSize: 12 }}>gemiddeld per week · {c.nWithout} {c.nWithout === 1 ? 'week' : 'weken'}</span></div>
            </div>
            <p className="small muted">{Math.abs(c.withOut - c.without) < 0.1
              ? 'Er is bijna geen verschil: uitgaan past goed in je plan.'
              : `In weken dat je uitgaat ligt je gewicht ${formatNumber(Math.abs(c.withOut - c.without), 2)} kg per week ${c.withOut > c.without ? 'hoger' : 'lager'} dan in weken zonder.`}</p>
          </>}
    </section>
  )
}
