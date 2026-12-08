import { describe, expect, it } from 'vitest'
import { summarize, type Workout } from './workout'

const DAY = 86_400_000
const ex = (id: string, sets: [number, number][]) => ({
  exerciseId: id, note: '', restSec: 150, reps: { min: 6, max: 10 }, rpe: { min: 7, max: 9 },
  sets: sets.map(([kg, reps]) => ({ type: 'WRK' as const, kg, reps, rpe: 8, done: true })),
})
const wo = (t: number, session: string, exs: ReturnType<typeof ex>[], minutes = 50): Workout =>
  ({ session, startedAt: t, finishedAt: t + minutes * 60000, exercises: exs })

const start = 0
const w1 = wo(1 * DAY, 'Upper A', [ex('bankdrukken', [[60, 8], [60, 8]]), ex('db-curl', [[12, 10]])])
const w2 = wo(8 * DAY, 'Upper A', [ex('bankdrukken', [[62.5, 8], [62.5, 7]]), ex('db-curl', [[12, 10]])], 47)

describe('samenvatting', () => {
  const s = summarize(w2, [w1], start)
  it('telt oefeningen, sets en minuten', () => {
    expect(s.exercises).toBe(2)
    expect(s.sets).toBe(3)
    expect(s.minutes).toBe(47)
  })
  it('nieuw record alleen bij hogere geschatte 1RM dan ooit', () => {
    expect(s.prs.map((p) => p.exerciseId)).toEqual(['bankdrukken'])
  })
  it('volume t.o.v. de vorige keer dezelfde sessie', () => {
    // vorige keer 960 + 120 = 1080 → nu 500 + 437,5 + 120 = 1057,5 → −2%
    expect(s.volume).toBeCloseTo(1057.5)
    expect(s.volumeChangePct).toBe(-2)
  })
  it('eerste keer: geen % en geen records', () => {
    const first = summarize(w1, [], start)
    expect(first.volumeChangePct).toBeNull()
    expect(first.prs).toEqual([])
  })
  it('week en dag van je schema', () => {
    expect(s.week).toBe(2)
    expect(s.day).toBe(1)
  })
  it('beste set', () => {
    expect(s.bestSet).toMatchObject({ exerciseId: 'bankdrukken', kg: 62.5, reps: 8 })
  })
})
