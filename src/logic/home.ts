/** Weekoverzicht en volgende workout voor Home. */
import type { DayPlan, Session, TrainingPlan } from './plan'
import type { SportType, Weekday } from './profile'
import type { Workout } from './workout'

const DAY = 86_400_000

export type DayStatus = 'gedaan' | 'gemist' | 'verschoven' | 'gepland' | 'sport' | 'rust'
export interface WeekDot { day: Weekday; date: number; status: DayStatus; session: string | null; sports: SportType[]; isToday: boolean }

/** Maandag 00:00 lokale tijd van de week van `now`. */
export function weekStart(now: Date): number {
  const d = new Date(now); d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}
const dayIndex = (t: number, monday: number) => Math.floor((t - monday) / DAY + 1e-6)

/**
 * Status per dag van deze week. Een geplande gymdag zonder workout telt pas als gemist
 * als je in totaal achterloopt; train je een dag later, dan heet hij 'verschoven'.
 */
export function weekDots(week: DayPlan[], workouts: Workout[], now: Date): WeekDot[] {
  const monday = weekStart(now)
  const today = dayIndex(now.getTime(), monday)
  const doneDays = new Set(workouts.filter((w) => w.finishedAt && w.startedAt >= monday && w.startedAt < monday + 7 * DAY)
    .map((w) => dayIndex(w.startedAt, monday)))
  const plannedPast = week.filter((d) => d.session && d.day < today).map((d) => d.day as number)
  // Een training vandaag maakt een eerder gemiste dag goed
  const doneBefore = [...doneDays].filter((d) => d <= today).length
  let deficit = Math.max(0, plannedPast.length - doneBefore)
  const missed = new Set<number>()
  for (const d of [...plannedPast].reverse()) {
    if (deficit === 0) break
    if (!doneDays.has(d)) { missed.add(d); deficit-- }
  }
  return week.map((p) => {
    const i = p.day as number
    let status: DayStatus
    if (doneDays.has(i)) status = 'gedaan'
    else if (p.session && i < today) status = missed.has(i) ? 'gemist' : 'verschoven'
    else if (p.session) status = 'gepland'
    else if (p.sports.length) status = 'sport'
    else status = 'rust'
    return { day: p.day, date: monday + i * DAY, status, session: p.session, sports: p.sports, isToday: i === today }
  })
}

/** Workouts gedaan deze week tegenover gepland, en % op schema (t/m vandaag). */
export function weekProgress(dots: WeekDot[]) {
  const planned = dots.filter((d) => d.session).length
  const done = dots.filter((d) => d.status === 'gedaan').length
  const todayDate = dots.find((x) => x.isToday)?.date ?? 0
  // Telt mee: geplande dagen vóór vandaag, en vandaag als je al getraind hebt
  const dueSoFar = dots.filter((d) => d.session && (d.date < todayDate || (d.isToday && d.status === 'gedaan'))).length
  const onSchedule = dueSoFar === 0 ? null : Math.min(100, Math.round((done / dueSoFar) * 100))
  return { planned, done, onSchedule }
}

export interface NextWorkout { session: Session; inDays: number; date: number }

/**
 * Volgende workout: de sessie na je laatst afgeronde (in de volgorde van je schema),
 * op de eerstvolgende geplande gymdag vanaf vandaag (of morgen als je vandaag al trainde).
 */
export function nextWorkout(plan: TrainingPlan, workouts: Workout[], now: Date): NextWorkout | null {
  if (!plan.sessions.length) return null
  const done = workouts.filter((w) => w.finishedAt).sort((a, b) => b.startedAt - a.startedAt)
  const lastIdx = done.length ? plan.sessions.findIndex((s) => s.name === done[0].session) : -1
  const session = plan.sessions[(lastIdx + 1) % plan.sessions.length]
  const monday = weekStart(now)
  const today = dayIndex(now.getTime(), monday)
  const trainedToday = done.some((w) => w.startedAt >= monday + today * DAY && w.startedAt < monday + (today + 1) * DAY)
  const gymDays = plan.week.filter((d) => d.session).map((d) => d.day as number)
  if (!gymDays.length) return null
  for (let k = trainedToday ? 1 : 0; k < 8; k++) {
    if (gymDays.includes((today + k) % 7)) return { session, inDays: k, date: monday + (today + k) * DAY }
  }
  return null
}

export const inDaysLabel = (n: number) => (n === 0 ? 'Vandaag' : n === 1 ? 'Morgen' : `Over ${n} dagen`)
