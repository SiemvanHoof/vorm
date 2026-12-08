import { useState } from 'react'
import { ExerciseSheet } from '../components/ExerciseSheet'
import { ExerciseImage } from '../components/ExerciseImage'
import { IconBeer, IconPlan } from '../components/Icons'
import { EmptyState, ScreenHeader } from '../components/ui'
import { EXERCISE_BY_ID, MUSCLE_NAME, VOLUME_MUSCLES, availableFrom, injuredJoints, type Muscle } from '../logic/exercises'
import { focusMuscles, weeklyVolume, type TrainingPlan } from '../logic/plan'
import { WEEKDAYS_LONG, type Profile } from '../logic/profile'
import { weeklySetTarget } from '../logic/training'
import { Oefeningen } from './Oefeningen'
import { CycleCard } from '../components/plan/CycleCard'
import { useTracking } from '../state/useTracking'

const SPORT_LABEL = { voetbaltraining: 'Voetbal', voetbalwedstrijd: 'Wedstrijd', tennis: 'Tennis', hardlopen: 'Hardlopen' } as const

export function Plan({ profile, plan, onSwap }: { profile: Profile | null; plan: TrainingPlan | null; onSwap: (key: string, id: string) => void }) {
  const [sheet, setSheet] = useState<{ session: string; index: number } | null>(null)
  const [view, setView] = useState<'schema' | 'oefeningen'>('schema')
  const t = useTracking()
  if (!profile || !plan) {
    return <div className="screen"><ScreenHeader eyebrow="Deze week" title="Plan" />
      <EmptyState icon={<IconPlan />} title="Nog geen plan" text="Vul eerst de vragenlijst in, dan staat hier je weekschema." /></div>
  }
  const todayIdx = (new Date().getDay() + 6) % 7
  const available = availableFrom(profile.location, profile.equipment)
  const injured = injuredJoints(profile.injuries)
  const vol = weeklyVolume(plan.sessions)
  const focus = focusMuscles(profile.focus)
  const sheetSession = sheet ? plan.sessions.find((s) => s.name === sheet.session) : null
  const sheetPlanned = sheetSession?.exercises[sheet!.index]
  const muscles: Muscle[] = [...VOLUME_MUSCLES, ...(focus.includes('onderarmen') ? ['onderarmen' as Muscle] : [])]

  return (
    <div className="screen">
      <ScreenHeader eyebrow={view === 'schema' ? `Training · ${profile.daysPerWeek}× per week` : 'Bibliotheek'} title="Plan" />
      <div className="segmented" role="tablist">
        {(['schema', 'oefeningen'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
            {v === 'schema' ? 'Schema' : 'Oefeningen'}
          </button>
        ))}
      </div>
      {view === 'oefeningen' ? <Oefeningen available={available} injured={injured} /> : <>
      {t.ready && <CycleCard profile={profile} plan={plan} workouts={t.workouts} planStart={t.planStart} />}

      <h2 className="h-m" style={{ marginTop: 8 }}>Deze week</h2>

      <section className="stack" style={{ gap: 8 }}>
        {plan.week.map((d) => (
          <div key={d.day} className={`glass ${d.day === todayIdx ? 'strong' : ''}`}
            style={{ padding: 14, borderColor: d.day === todayIdx ? 'rgba(var(--accent-rgb),.5)' : undefined }}>
            <div className="row between">
              <span style={{ fontWeight: 650, textTransform: 'capitalize' }}>{WEEKDAYS_LONG[d.day]}{d.day === todayIdx && <span className="faint small"> · vandaag</span>}</span>
              <div className="chips" style={{ justifyContent: 'flex-end' }}>
                {d.session && <button className="chip chip-btn accent" onClick={() => document.getElementById(`sessie-${d.session}`)?.scrollIntoView({ behavior: 'smooth' })}>{d.session}</button>}
                {d.sports.map((s) => <span key={s} className="chip">{SPORT_LABEL[s]}</span>)}
                {d.goingOut && <span className="chip"><IconBeer size={14} /> Uitgaan</span>}
                {!d.session && !d.sports.length && !d.goingOut && <span className="chip" style={{ color: 'var(--text-3)' }}>Rust</span>}
              </div>
            </div>
            {d.notes.map((n) => <p key={n} className="small" style={{ color: 'var(--warning)', marginTop: 6 }}>{n}</p>)}
          </div>
        ))}
      </section>

      <h2 className="h-m" style={{ marginTop: 8 }}>Je sessies</h2>
      {plan.sessions.map((s) => (
        <section key={s.name} id={`sessie-${s.name}`} className="glass stack" style={{ gap: 10, scrollMarginTop: 20 }}>
          <div className="row between">
            <h3 className="h-s">{s.name}</h3>
            <span className="small" style={{ color: s.estMinutes > profile.minutesPerSession + 10 ? 'var(--warning)' : 'var(--text-2)' }}>± {s.estMinutes} min</span>
          </div>
          {s.exercises.map((p, i) => {
            const ex = EXERCISE_BY_ID[p.exerciseId]
            return (
              <button key={i} className="row" onClick={() => setSheet({ session: s.name, index: i })}
                style={{ background: 'none', border: 0, color: 'inherit', textAlign: 'left', padding: '4px 0', cursor: 'pointer', font: 'inherit', minHeight: 48 }}>
                <ExerciseImage id={p.exerciseId} size={48} />
                <span className="stack" style={{ gap: 2, flex: 1 }}>
                  <span style={{ fontWeight: 600 }}>{ex.name}</span>
                  <span className="muted small">{p.sets} × {p.reps.min}–{p.reps.max} · RPE {p.rpe.min}–{p.rpe.max}{p.warmupSets ? ` · ${p.warmupSets} warming-up` : ''}</span>
                </span>
                <span className="faint">›</span>
              </button>
            )
          })}
          {s.estMinutes > profile.minutesPerSession + 10 && (
            <p className="small muted">Dit is langer dan je {profile.minutesPerSession} minuten, omdat je weekdoel per spier anders niet gehaald wordt. Kort de rust in bij isolatie-oefeningen of kies een dag extra.</p>
          )}
        </section>
      ))}

      <section className="glass stack" style={{ gap: 10 }}>
        <h3 className="h-s">Sets per spier per week</h3>
        <p className="muted small">Meehelpende spieren tellen als halve set. Wit = focus-spier (+4).</p>
        {muscles.map((m) => {
          const target = weeklySetTarget(profile.experience!, focus.includes(m))
          const v = vol[m] ?? 0
          return (
            <div key={m} className="stack" style={{ gap: 4 }}>
              <div className="row between small"><span>{MUSCLE_NAME[m]}</span><span className="muted">{String(v).replace('.', ',')} / {target}</span></div>
              <div className="progress"><span style={{ width: `${Math.min(100, (v / target) * 100)}%`, background: focus.includes(m) ? '#f5f3f3' : 'var(--accent)' }} /></div>
            </div>
          )
        })}
      </section>

      <section className="glass stack">
        <h3 className="h-s">Over je sixpack</h3>
        <p className="muted small">Je traint je buik 2–3× per week als 'core'. Dat maakt je buikspieren sterker, maar of je ze <b>ziet</b> hangt af van een laag vetpercentage. Buikoefeningen verbranden geen buikvet: dat gebeurt overal tegelijk, door voeding.</p>
      </section>

      </>}
      <ExerciseSheet open={!!sheet} onClose={() => setSheet(null)} exerciseId={sheetPlanned?.exerciseId ?? null}
        planned={sheetPlanned} available={available} injured={injured}
        onSwap={(id) => sheet && onSwap(`${sheet.session}#${sheet.index}`, id)} />
    </div>
  )
}
