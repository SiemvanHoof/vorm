import { planFromProfile } from '../../logic/energy'
import { formatNumber } from '../../logic/format'
import type { Profile } from '../../logic/profile'
import { avgAround, isoDay, weekCheck, MIN_WEIGHINS_PER_WEEK } from '../../logic/stats'
import { rollingAverage, ADAPT_FROM_WEEK } from '../../logic/tracking'
import type { Tracking } from '../../state/useTracking'
import { Chart } from '../Chart'
import { DayInput } from './DayInput'

const kg = (n: number, d = 1) => `${formatNumber(n, d)} kg`
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${formatNumber(Math.abs(n), 2)} kg`

/** Weging van vandaag, gewichtslijn (7-daags gemiddelde) en de wekelijkse check met aanpassing. */
export function WeightCard({ t, profile, onProfile }: { t: Tracking; profile: Profile; onProfile: (p: Profile) => void }) {
  const today = isoDay(Date.now())
  const todayLog = t.days.find((d) => d.date === today)
  const weighIns = t.days.filter((d) => d.kg !== undefined).map((d) => ({ date: d.date, kg: d.kg! }))
  const recent = weighIns.filter((w) => Date.parse(w.date) > Date.now() - 56 * 86_400_000)
  const avg = rollingAverage(weighIns).filter((a) => recent.some((r) => r.date === a.date))
  const cur = avgAround(weighIns, today)
  const energy = planFromProfile(profile)
  const check = energy ? weekCheck({
    weighIns, today, planStart: t.planStart, now: Date.now(), profile, rmr: energy.rmr,
    currentTarget: energy.target.kcal, target: energy.target, goal: energy.effectiveGoal,
  }) : null
  const applied = check ? t.adjustLog.find((a) => a.week === check.week) : undefined
  const adj = check?.adjustment

  const apply = async () => {
    if (!adj || !check) return
    onProfile({ ...profile, kcalAdjust: (profile.kcalAdjust ?? 0) + adj.change })
    await t.logAdjustment({ week: check.week, change: adj.change, uitleg: adj.uitleg, at: Date.now() })
  }

  return (
    <section className="stack" style={{ gap: 12 }}>
      <div className="row" style={{ gap: 10 }}>
        <DayInput label="Gewicht vandaag" unit="kg" min={30} max={250} value={todayLog?.kg} onSave={(v) => t.logDay(today, { kg: v })} />
        <DayInput label="Slaap vannacht" unit="uur" min={0} max={16} value={todayLog?.sleepH} onSave={(v) => t.logDay(today, { sleepH: v })} />
      </div>
      <p className="faint small">Weeg je 's ochtends, na het plassen en vóór het ontbijt. Je gewicht schommelt elke dag; het gemiddelde van 7 dagen laat zien waar je echt heen gaat.</p>

      <div className="glass stack" style={{ gap: 10 }}>
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <div className="stack" style={{ gap: 4 }}>
            <p className="eyebrow">Gemiddelde 7 dagen</p>
            <p className="big-num">{cur ? kg(cur.avg) : '–'}</p>
          </div>
          {check?.changeKg != null && <span className="chip" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{signed(check.changeKg)} / week</span>}
        </div>
        {recent.length > 0
          ? <Chart label="Gewicht: bolletjes zijn wegingen, de lijn is het 7-daags gemiddelde" dots={recent.map((w) => ({ t: Date.parse(w.date), v: w.kg }))} line={avg.map((a) => ({ t: Date.parse(a.date), v: a.avg }))} unit="" />
          : <p className="muted small">Nog geen wegingen. Vul hierboven je gewicht van vandaag in.</p>}
        {recent.length > 0 && <p className="faint" style={{ fontSize: 12 }}>Bolletjes = losse wegingen · rode lijn = gemiddelde van 7 dagen</p>}
      </div>

      {check && (
        <div className="glass stack" style={{ gap: 10 }}>
          <p className="eyebrow">Week {check.week} · je eetdoel</p>
          <p className="h-m">{formatNumber(energy!.target.kcal)} kcal per dag</p>
          {check.tooFast && <p className="notice">Je valt sneller af dan 1% van je gewicht per week. Dat is te snel: je verliest dan ook spiermassa. Je doel gaat daarom omhoog.</p>}
          {check.changeKg === null && <p className="muted small">Weeg je minstens {MIN_WEIGHINS_PER_WEEK}× per week, twee weken lang. Dan ziet de app of je doel klopt.</p>}
          {adj && check.week < ADAPT_FROM_WEEK && <p className="muted small">{adj.uitleg} Vanaf week {ADAPT_FROM_WEEK} past de app je doel elke week aan (max. 150 kcal).</p>}
          {adj && check.week >= ADAPT_FROM_WEEK && (applied
            ? <p className="notice good">{applied.uitleg}</p>
            : adj.change === 0
              ? <p className="notice good">{adj.uitleg}</p>
              : <>
                  <p className="small">{adj.uitleg}</p>
                  <button className="btn btn-primary btn-block" onClick={apply}>Pas mijn doel aan ({adj.change > 0 ? '+' : '−'}{Math.abs(adj.change)} kcal)</button>
                </>)}
          {(profile.kcalAdjust ?? 0) !== 0 && <p className="faint" style={{ fontSize: 12 }}>Totaal aangepast sinds de start: {profile.kcalAdjust! > 0 ? '+' : '−'}{Math.abs(profile.kcalAdjust!)} kcal.</p>}
        </div>
      )}
    </section>
  )
}
