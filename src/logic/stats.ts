/** Rekenwerk voor het Stats-scherm: gewichtstrend, kracht, sets per spier, slaap en uitgaan vergelijken. */
import { totalDrinks } from './alcohol'
import { calorieTarget, type Target } from './energy'
import { EXERCISE_BY_ID } from './exercises'
import type { OutPlan } from './goingOut'
import type { Profile } from './profile'
import { countSets, epley1RM } from './training'
import { weeklyAdjustment, type Adjustment, type WeighIn } from './tracking'
import type { Workout } from './workout'

const DAY = 86_400_000
export const WEEK = 7 * DAY
/** Minimaal aantal wegingen per 7 dagen om een trend te mogen berekenen. */
export const MIN_WEIGHINS_PER_WEEK = 3
/** Nooit sneller dan 1% van je gewicht per week afvallen (spec). */
export const MAX_LOSS_PER_WEEK = 0.01
/** Slaapadvies uit de vragenlijst. */
export const SLEEP_ADVICE = { min: 7, max: 9 } as const
/** Vergelijking met/zonder uitgaan pas na 4 weken. */
export const OUT_COMPARE_WEEKS = 4

export const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10)
const dayNum = (d: string) => Math.floor(Date.parse(d + 'T00:00:00Z') / DAY)

/** Gemiddelde van de wegingen in de 7 dagen t/m `date`, met het aantal wegingen. */
export function avgAround(weighIns: WeighIn[], date: string): { avg: number; n: number } | null {
  const end = dayNum(date)
  const win = weighIns.filter((w) => dayNum(w.date) > end - 7 && dayNum(w.date) <= end)
  if (!win.length) return null
  return { avg: win.reduce((a, w) => a + w.kg, 0) / win.length, n: win.length }
}

/** Verandering van het 7-daags gemiddelde t.o.v. een week eerder (null als er te weinig wegingen zijn). */
export function weeklyChange(weighIns: WeighIn[], date: string): number | null {
  const now = avgAround(weighIns, date)
  const prev = avgAround(weighIns, isoDay(Date.parse(date + 'T00:00:00Z') - WEEK))
  if (!now || !prev || now.n < MIN_WEIGHINS_PER_WEEK || prev.n < MIN_WEIGHINS_PER_WEEK) return null
  return now.avg - prev.avg
}

/** Weeknummer van je schema (week 1 = de eerste 7 dagen). */
export const planWeek = (planStart: number, now: number) => Math.max(1, Math.floor((now - planStart) / WEEK) + 1)

/** Gedane sets (geen opwarmsets) per spier in [from, to), fractioneel geteld. */
export function setsPerMuscle(workouts: Workout[], from: number, to: number): Record<string, number> {
  const entries = workouts.filter((w) => w.startedAt >= from && w.startedAt < to).flatMap((w) => w.exercises.map((e) => {
    const ex = EXERCISE_BY_ID[e.exerciseId]
    return { primary: ex?.primary ?? [], secondary: ex?.secondary ?? [], sets: e.sets.filter((s) => s.done && s.type !== 'WU').length }
  }))
  return countSets(entries)
}

/** Beste geschatte 1RM per workout voor één oefening, oudste eerst. */
export function strengthSeries(exerciseId: string, workouts: Workout[]): { t: number; oneRm: number; kg: number; reps: number }[] {
  const out: { t: number; oneRm: number; kg: number; reps: number }[] = []
  for (const w of [...workouts].sort((a, b) => a.startedAt - b.startedAt)) {
    let best: { oneRm: number; kg: number; reps: number } | null = null
    for (const e of w.exercises) if (e.exerciseId === exerciseId)
      for (const s of e.sets) if (s.done && s.type === 'WRK' && s.kg && s.reps) {
        const one = epley1RM(s.kg, s.reps)
        if (!best || one > best.oneRm) best = { oneRm: one, kg: s.kg, reps: s.reps }
      }
    if (best) out.push({ t: w.startedAt, ...best })
  }
  return out
}

/** Oefeningen met minstens één gedane werkset, vaakst gedaan eerst. */
export function trainedExercises(workouts: Workout[]): string[] {
  const n: Record<string, number> = {}
  for (const w of workouts) for (const e of w.exercises)
    if (e.sets.some((s) => s.done && s.type === 'WRK' && s.kg && s.reps)) n[e.exerciseId] = (n[e.exerciseId] ?? 0) + 1
  return Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b))
}

/** Gemiddelde slaap over de laatste 7 dagen t/m `date`. */
export function sleepAverage(days: { date: string; sleepH?: number }[], date: string): number | null {
  const end = dayNum(date)
  const v = days.filter((d) => d.sleepH !== undefined && dayNum(d.date) > end - 7 && dayNum(d.date) <= end).map((d) => d.sleepH!)
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

export interface WeekCheck {
  week: number
  changeKg: number | null
  /** Sneller afvallen dan 1% per week */
  tooFast: boolean
  adjustment: Adjustment | null
}

/**
 * Wekelijkse check: verandering van je gemiddelde gewicht en (vanaf week 3) een aanpassing van ±150 kcal max.
 * We nemen aan dat je je menu volgt, dus inname ≈ huidig doel.
 */
export function weekCheck(opts: {
  weighIns: WeighIn[]; today: string; planStart: number; now: number
  profile: Profile; rmr: number; currentTarget: number; target: Target; goal: Profile['goal']
}): WeekCheck {
  const { weighIns, today, planStart, now, profile, rmr, currentTarget, target } = opts
  const week = planWeek(planStart, now)
  const changeKg = weeklyChange(weighIns, today)
  const weight = avgAround(weighIns, today)?.avg ?? profile.weightKg ?? 0
  const tooFast = changeKg !== null && changeKg < -MAX_LOSS_PER_WEEK * weight
  if (changeKg === null || !opts.goal || !profile.experience || profile.age === null) return { week, changeKg, tooFast, adjustment: null }
  const observed = currentTarget - (changeKg * 7700) / 7
  const ideal = calorieTarget({ goal: opts.goal, tdee: observed, rmr, weightKg: weight, experience: profile.experience, age: profile.age }).kcal
  const adjustment = weeklyAdjustment({ week, currentTarget, idealTarget: ideal, rmr, weeklyChangeKg: changeKg, plannedChangeKg: target.weeklyChangeKg })
  return { week, changeKg, tooFast, adjustment }
}

/** Gemiddelde weekverandering in weken mét en zonder uitgaan (pas na 4 volle weken, met van beide minstens één). */
export function outComparison(weighIns: WeighIn[], outPlan: OutPlan, planStart: number, now: number) {
  const full = Math.floor((now - planStart) / WEEK)
  if (full < OUT_COMPARE_WEEKS) return null
  const withOut: number[] = []; const without: number[] = []
  for (let i = 1; i <= full; i++) {
    const end = planStart + i * WEEK - DAY
    const change = weeklyChange(weighIns, isoDay(end))
    if (change === null) continue
    const from = isoDay(planStart + (i - 1) * WEEK); const to = isoDay(end)
    const out = Object.entries(outPlan).some(([d, e]) => d >= from && d <= to && totalDrinks(e.actual ?? e.expected) > 0)
    ;(out ? withOut : without).push(change)
  }
  if (!withOut.length || !without.length) return null
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
  return { withOut: mean(withOut), without: mean(without), nWith: withOut.length, nWithout: without.length }
}
