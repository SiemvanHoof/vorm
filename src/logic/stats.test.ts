import { describe, expect, it } from 'vitest'
import { calorieTarget } from './energy'
import { emptyProfile } from './profile'
import { avgAround, isoDay, outComparison, planWeek, setsPerMuscle, sleepAverage, strengthSeries, trainedExercises, weekCheck, weeklyChange, WEEK } from './stats'
import type { Workout } from './workout'

const DAY = 86_400_000
const t0 = Date.parse('2027-01-04T00:00:00Z') // maandag
const d = (i: number) => isoDay(t0 + i * DAY)
/** Dagelijkse weging die per week `perWeek` kg verandert. */
const series = (days: number, start: number, perWeek: number) => Array.from({ length: days }, (_, i) => ({ date: d(i), kg: start + (perWeek * i) / 7 }))

describe('gewichtstrend', () => {
  it('7-daags gemiddelde', () => {
    expect(avgAround([{ date: d(0), kg: 80 }, { date: d(3), kg: 82 }, { date: d(9), kg: 90 }], d(6))).toEqual({ avg: 81, n: 2 })
  })
  it('weekverandering van het gemiddelde', () => {
    expect(weeklyChange(series(14, 80, -0.5), d(13))).toBeCloseTo(-0.5)
  })
  it('te weinig wegingen → geen trend', () => {
    const few = [{ date: d(0), kg: 80 }, { date: d(1), kg: 80 }, { date: d(8), kg: 79 }, { date: d(9), kg: 79 }, { date: d(10), kg: 79 }]
    expect(weeklyChange(few, d(10))).toBeNull()
  })
  it('weeknummer', () => {
    expect(planWeek(t0, t0)).toBe(1)
    expect(planWeek(t0, t0 + 14 * DAY)).toBe(3)
  })
})

describe('wekelijkse check', () => {
  const profile = { ...emptyProfile(), age: 19, sex: 'man' as const, heightCm: 182, weightKg: 80, goal: 'vetverlies' as const, experience: 'beginner' as const }
  const target = calorieTarget({ goal: 'vetverlies', tdee: 3000, rmr: 1900, weightKg: 80, experience: 'beginner', age: 19 })
  const base = { profile, rmr: 1900, currentTarget: target.kcal, target, goal: 'vetverlies' as const, planStart: t0 }
  it('week 1–2: alleen meten, doel blijft gelijk', () => {
    const c = weekCheck({ ...base, weighIns: series(14, 80, 0), today: d(13), now: t0 + 13 * DAY })
    expect(c.week).toBe(2)
    expect(c.adjustment?.change).toBe(0)
  })
  it('vanaf week 3, geen gewichtsverlies → max. 150 kcal omlaag', () => {
    const c = weekCheck({ ...base, weighIns: series(21, 80, 0), today: d(20), now: t0 + 20 * DAY })
    expect(c.adjustment?.change).toBe(-150)
  })
  it('sneller dan 1% per week afvallen → waarschuwing en omhoog', () => {
    const c = weekCheck({ ...base, weighIns: series(21, 80, -1.2), today: d(20), now: t0 + 20 * DAY })
    expect(c.tooFast).toBe(true)
    expect(c.adjustment!.change).toBeGreaterThan(0)
  })
  it('nooit onder je RMR', () => {
    const c = weekCheck({ ...base, rmr: target.kcal - 50, weighIns: series(21, 80, 0), today: d(20), now: t0 + 20 * DAY })
    expect(c.adjustment!.newTarget).toBeGreaterThanOrEqual(target.kcal - 50)
  })
})

const w = (day: number, kg: number, reps: number, extra: Partial<Workout> = {}): Workout => ({
  session: 'Upper A', startedAt: t0 + day * DAY, finishedAt: t0 + day * DAY + 3e6, ...extra,
  exercises: [{ exerciseId: 'bankdrukken', note: '', restSec: 150, reps: { min: 6, max: 10 }, rpe: { min: 7, max: 9 }, sets: [
    { type: 'WU', kg: 40, reps: 8, rpe: null, done: true },
    { type: 'WRK', kg, reps, rpe: 8, done: true },
    { type: 'WRK', kg, reps, rpe: 8, done: false },
  ] }],
})

describe('training', () => {
  it('sets per spier: geen opwarmsets, meehelpende spier telt half', () => {
    const s = setsPerMuscle([w(0, 60, 8)], t0, t0 + WEEK)
    expect(Object.values(s).some((v) => v === 1)).toBe(true)
    expect(Object.values(s).every((v) => v === 1 || v === 0.5)).toBe(true)
    expect(setsPerMuscle([w(8, 60, 8)], t0, t0 + WEEK)).toEqual({})
  })
  it('krachtlijn: beste set per workout', () => {
    const s = strengthSeries('bankdrukken', [w(7, 62.5, 8), w(0, 60, 8)])
    expect(s.map((x) => x.kg)).toEqual([60, 62.5])
    expect(s[1].oneRm).toBeGreaterThan(s[0].oneRm)
  })
  it('lijst van getrainde oefeningen', () => {
    expect(trainedExercises([w(0, 60, 8)])).toEqual(['bankdrukken'])
  })
})

describe('slaap en uitgaan', () => {
  it('gemiddelde slaap van 7 dagen', () => {
    expect(sleepAverage([{ date: d(0), sleepH: 7 }, { date: d(1), sleepH: 8 }, { date: d(1), kg: 80 } as never], d(6))).toBe(7.5)
  })
  it('vergelijking pas na 4 weken en met beide soorten weken', () => {
    const weigh = series(35, 80, -0.5)
    const out = { [d(5)]: { expected: { bier: 6 } }, [d(19)]: { expected: { bier: 6 } } }
    expect(outComparison(weigh, out, t0, t0 + 20 * DAY)).toBeNull()
    const c = outComparison(weigh, out, t0, t0 + 35 * DAY)!
    expect(c.nWith + c.nWithout).toBe(4) // week 1 heeft geen week ervoor
    expect(c.withOut).toBeCloseTo(-0.5)
  })
})
