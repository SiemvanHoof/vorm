import { describe, expect, it } from 'vitest'
import { consistencyGrid, cycleInfo } from './cycle'
import type { Workout } from './workout'

const DAY = 86_400_000
const start = Date.parse('2027-01-04T00:00:00Z')
const w = (d: number, kg: number): Workout => ({ session: 'Upper A', startedAt: start + d * DAY, finishedAt: start + d * DAY + 3e6,
  exercises: [{ exerciseId: 'bankdrukken', note: '', restSec: 150, reps: { min: 6, max: 10 }, rpe: { min: 7, max: 9 }, sets: [{ type: 'WRK', kg, reps: 8, rpe: 8, done: true }] }] })

describe('cyclus', () => {
  it('week van 6, procent en einddatum', () => {
    const c = cycleInfo(start, start + 17 * DAY)
    expect(c.week).toBe(3)
    expect(c.weeks).toBe(6)
    expect(c.pct).toBe(40)
    expect(c.end).toBe(start + 42 * DAY)
    expect(c.overdue).toBe(false)
  })
  it('na 6 weken: deload aan de beurt', () => {
    expect(cycleInfo(start, start + 43 * DAY).overdue).toBe(true)
  })
  it('raster: klaar, record, gemist en open', () => {
    const c = cycleInfo(start, start + 9 * DAY)
    const g = consistencyGrid([w(0, 60), w(2, 60), w(8, 65)], c, 3, start + 9 * DAY)
    expect(g[0]).toEqual(['klaar', 'klaar', 'gemist'])
    expect(g[1]).toEqual(['record', 'open', 'open'])
    expect(g).toHaveLength(6)
  })
})
