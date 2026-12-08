import { WEEKDAYS } from '../../logic/profile'
import { weekProgress, type WeekDot } from '../../logic/home'
import { IconArrowUpRight, IconBall, IconCheck, IconMoon, IconX } from '../Icons'

const TITLE: Record<WeekDot['status'], string> = {
  gedaan: 'Getraind', gemist: 'Gemist', verschoven: 'Verschoven naar een andere dag', gepland: 'Training gepland', sport: 'Sport', rust: 'Rustdag',
}

function Dot({ d }: { d: WeekDot }) {
  const icon = d.status === 'gedaan' ? <IconCheck size={14} />
    : d.status === 'gemist' ? <IconX size={12} />
    : d.status === 'sport' ? <IconBall size={16} />
    : d.status === 'rust' ? <IconMoon size={15} />
    : null
  return <span className={`wdot ${d.status}${d.isToday ? ' today' : ''}`} title={TITLE[d.status]}>{icon}</span>
}

/** Weekoverzicht: bolletje per dag, aantal workouts en % op schema. */
export function WeekSummary({ dots, onOpen }: { dots: WeekDot[]; onOpen: () => void }) {
  const p = weekProgress(dots)
  return (
    <section className="stack" style={{ gap: 10 }}>
      <p className="eyebrow">Jouw trainingsoverzicht</p>
      <div className="glass stack" style={{ gap: 16 }}>
        <div className="row between">
          <span className="h-s">Workouts</span>
          <button className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Naar je schema" onClick={onOpen}><IconArrowUpRight size={16} /></button>
        </div>
        <div className="wdots">
          {dots.map((d) => (
            <div key={d.day} className="stack" style={{ alignItems: 'center', gap: 6 }}>
              <Dot d={d} />
              <span className={`small ${d.isToday ? '' : 'faint'}`} style={d.isToday ? { fontWeight: 700 } : undefined}>{WEEKDAYS[d.day][0].toUpperCase()}</span>
            </div>
          ))}
        </div>
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <div className="row" style={{ gap: 8, alignItems: 'baseline' }}>
            <span className="big-num">{p.done}<span className="muted" style={{ fontSize: 20 }}>/{p.planned}</span></span>
            <span className="muted small" style={{ lineHeight: 1.2 }}>gedaan<br />deze week</span>
          </div>
          <div className="stack" style={{ alignItems: 'flex-end', gap: 2 }}>
            <b className="h-m" style={{ color: p.onSchedule === null ? 'var(--text-2)' : p.onSchedule >= 100 ? 'var(--done)' : 'var(--text)' }}>{p.onSchedule === null ? '–' : `${p.onSchedule}%`}</b>
            <span className="muted small">op schema</span>
          </div>
        </div>
        <div className="row faint" style={{ gap: 12, fontSize: 11, flexWrap: 'wrap' }}>
          <span><span className="wdot-mini gedaan" /> getraind</span>
          <span><span className="wdot-mini gepland" /> gepland</span>
          <span><span className="wdot-mini gemist" /> gemist</span>
          <span className="row" style={{ gap: 3 }}><IconBall size={11} /> sport</span><span className="row" style={{ gap: 3 }}><IconMoon size={11} /> rust</span>
        </div>
      </div>
    </section>
  )
}
