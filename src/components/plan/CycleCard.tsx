import { useEffect, useState } from 'react'
import { getSetting } from '../../db'
import { consistencyGrid, cycleInfo, type Cell } from '../../logic/cycle'
import { MUSCLE_NAME } from '../../logic/exercises'
import { focusMuscles, type TrainingPlan } from '../../logic/plan'
import type { Profile } from '../../logic/profile'
import { REP_RANGE, RPE_RANGE } from '../../logic/training'
import type { Workout } from '../../logic/workout'
import { IconCheck, IconTrophy } from '../Icons'

const NAME = { spiermassa: 'Opbouw', vetverlies: 'Vet verliezen', recomp: 'Recomp' } as const
const SUB = { spiermassa: 'Spieren laten groeien met steeds iets meer gewicht', vetverlies: 'Kracht behouden terwijl je vet verliest', recomp: 'Langzaam vet eraf, spieren erbij' } as const
const date = (t: number) => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })

/** Huidige cyclus (6 weken tot de deload), regels en consistentie-raster. */
export function CycleCard({ profile, plan, workouts, planStart }: { profile: Profile; plan: TrainingPlan; workouts: Workout[]; planStart: number }) {
  const [start, setStart] = useState(planStart)
  useEffect(() => { getSetting('lastDeload', planStart).then((v) => setStart(Math.max(v, planStart))) }, [planStart])
  const now = Date.now()
  const c = cycleInfo(start, now)
  const goal = profile.goal ?? 'spiermassa'
  const focus = focusMuscles(profile.focus)
  const perWeek = plan.week.filter((d) => d.session).length
  const grid = consistencyGrid(workouts, c, perWeek, now)
  const done = grid.flat().filter((x) => x === 'klaar' || x === 'record').length
  const due = grid.flat().filter((x) => x !== 'open').length

  return (
    <>
      <section className="stack" style={{ gap: 10 }}>
        <p className="eyebrow">Jouw trainingscyclus</p>
        <div className="cycle-card">
          <span className="chip next-when" style={{ position: 'static', alignSelf: 'flex-start' }}>Huidig</span>
          <div className="stack" style={{ gap: 4 }}>
            <h2 className="head" style={{ fontSize: 28, fontWeight: 800 }}>{NAME[goal]}</h2>
            <p className="muted small">{SUB[goal]}</p>
          </div>
          <div className="row between small"><b>Week {c.week} van {c.weeks}</b><span className="muted">{c.pct}% gedaan</span></div>
          <div className="cycle-segs">{Array.from({ length: c.weeks * 4 }, (_, i) => <span key={i} className={i < Math.round((c.pct / 100) * c.weeks * 4) ? 'on' : ''} />)}</div>
          <div className="row between faint" style={{ fontSize: 12 }}><span>Gestart {date(c.start)}</span><span>Deload vanaf {date(c.end)}</span></div>
          {c.overdue && <p className="notice small">Je 6 weken zitten erop. Start bij Train een deload-week: de helft van de sets, daarna begint een nieuwe cyclus.</p>}
        </div>
      </section>

      <div className="cycle-grid">
        <div className="glass stack" style={{ gap: 6 }}><span className="muted small">Focus</span><b className="h-s">{focus.length ? focus.map((m) => MUSCLE_NAME[m]).join(', ') : 'Alles gelijk'}</b></div>
        <div className="glass stack" style={{ gap: 6 }}><span className="muted small">Per week</span><b className="h-s">{perWeek} trainingen</b></div>
        <div className="glass stack" style={{ gap: 6, gridColumn: '1 / -1' }}>
          <span className="muted small">Zo train je</span>
          <div className="row" style={{ gap: 18, flexWrap: 'wrap' }}>
            <span className="stack" style={{ gap: 2 }}><b>Dubbele progressie</b><span className="faint" style={{ fontSize: 12 }}>eerst meer reps, dan meer kg</span></span>
            <span className="stack" style={{ gap: 2 }}><b>RPE {RPE_RANGE.samengesteld.min}–{RPE_RANGE.isolatie.max}</b><span className="faint" style={{ fontSize: 12 }}>0–3 reps over</span></span>
            <span className="stack" style={{ gap: 2 }}><b>{REP_RANGE.samengesteld.min}–{REP_RANGE.samengesteld.max} / {REP_RANGE.isolatie.min}–{REP_RANGE.isolatie.max}</b><span className="faint" style={{ fontSize: 12 }}>reps zwaar / licht</span></span>
          </div>
        </div>
      </div>

      <section className="glass stack" style={{ gap: 12 }}>
        <div className="row between"><p className="eyebrow">Consistentie</p><span className="faint small">{due ? `${Math.round((done / due) * 100)}% gedaan` : 'net begonnen'}</span></div>
        <div className="cons-grid" style={{ gridTemplateColumns: `52px repeat(${perWeek}, 1fr)` }}>
          <span />
          {Array.from({ length: perWeek }, (_, k) => <span key={k} className="faint" style={{ fontSize: 11, textAlign: 'center' }}>Training {k + 1}</span>)}
          {grid.map((row, wk) => [
            <span key={`l${wk}`} className={wk + 1 === c.week ? 'small' : 'faint small'} style={{ alignSelf: 'center', fontWeight: wk + 1 === c.week ? 700 : 400 }}>Week {wk + 1}</span>,
            ...row.map((cell: Cell, k) => (
              <span key={`${wk}-${k}`} className={`cons-cell ${cell}`} title={{ klaar: 'Gedaan', record: 'Gedaan, met nieuw record', gemist: 'Gemist', open: 'Nog te doen' }[cell]}>
                {cell === 'klaar' && <IconCheck size={13} />}{cell === 'record' && <IconTrophy size={14} />}
              </span>
            )),
          ])}
        </div>
        <p className="faint" style={{ fontSize: 12 }}>✓ gedaan · 🏆 gedaan met een nieuw record · leeg = nog te doen</p>
      </section>
    </>
  )
}
