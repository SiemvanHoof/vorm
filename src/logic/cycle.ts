/** Trainingscyclus: 6 weken opbouwen tot de deload, plus het consistentie-raster. */
import { DELOAD_AFTER_WEEKS } from './training'
import { summarize, type Workout } from './workout'

const DAY = 86_400_000
const WEEK = 7 * DAY

export interface CycleInfo { start: number; end: number; week: number; weeks: number; pct: number; overdue: boolean }

/** Cyclus vanaf de start van je plan of je laatste deload, 6 weken lang. */
export function cycleInfo(start: number, now: number): CycleInfo {
  const weeks = DELOAD_AFTER_WEEKS
  const end = start + weeks * WEEK
  const week = Math.max(1, Math.floor((now - start) / WEEK) + 1)
  return { start, end, week: Math.min(week, weeks), weeks, pct: Math.min(100, Math.round(((now - start) / (end - start)) * 100)), overdue: now >= end }
}

export type Cell = 'klaar' | 'record' | 'gemist' | 'open'

/** Raster weken × trainingen: per week de eerste N workouts (N = trainingen per week), met 🏆 bij een nieuw record. */
export function consistencyGrid(workouts: Workout[], cycle: CycleInfo, perWeek: number, now: number): Cell[][] {
  const done = workouts.filter((w) => w.finishedAt).sort((a, b) => a.startedAt - b.startedAt)
  return Array.from({ length: cycle.weeks }, (_, wk) => {
    const from = cycle.start + wk * WEEK, to = from + WEEK
    const inWeek = done.filter((w) => w.startedAt >= from && w.startedAt < to)
    return Array.from({ length: perWeek }, (_, k) => {
      const w = inWeek[k]
      if (w) return summarize(w, done.filter((x) => x.startedAt < w.startedAt), cycle.start).prs.length ? 'record' : 'klaar'
      return to <= now ? 'gemist' : 'open'
    })
  })
}
