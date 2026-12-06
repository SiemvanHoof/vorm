import { describe, expect, it } from 'vitest'
import type { Session } from './plan'
import { createWorkout, deloadSuggested, historyFor, progress, warmupKgs, workoutVolume, type Workout } from './workout'

const session: Session = {
  name: 'Upper A', estMinutes: 60,
  exercises: [{ exerciseId: 'bankdrukken', sets: 3, reps: { min: 6, max: 10 }, rpe: { min: 7, max: 9 }, restSec: 150, warmupSets: 2 }],
}

const done = (kg: number, reps: number, rpe = 8) => ({ type: 'WRK' as const, kg, reps, rpe, done: true })
const past = (t: number, sets: ReturnType<typeof done>[]): Workout => ({
  session: 'Upper A', startedAt: t, finishedAt: t + 1, exercises: [{ exerciseId: 'bankdrukken', note: '', restSec: 150, reps: { min: 6, max: 10 }, rpe: { min: 7, max: 9 }, sets }],
})

describe('nieuwe workout', () => {
  it('eerste keer: geen gewicht ingevuld, wel warming-up-rijen', () => {
    const w = createWorkout(session, [])
    expect(w.exercises[0].sets.map((s) => s.type)).toEqual(['WU', 'WU', 'WRK', 'WRK', 'WRK'])
    expect(w.exercises[0].sets[2].kg).toBeNull()
  })
  it('na alle sets 10 herhalingen: +2,5 kg, terug naar 6, met vorige waarden voor de pijltjes', () => {
    const w = createWorkout(session, [past(1, [done(60, 10), done(60, 10), done(60, 10)])])
    const work = w.exercises[0].sets.filter((s) => s.type === 'WRK')
    expect(work[0]).toMatchObject({ kg: 62.5, reps: 6, prevKg: 60, prevReps: 10 })
  })
  it('warming-up 50% en 70% van het werkgewicht', () => {
    expect(warmupKgs(80, 2)).toEqual([40, 55])
  })
  it('deload: helft van de sets', () => {
    const w = createWorkout(session, [past(1, [done(60, 8)])], true)
    expect(w.exercises[0].sets.filter((s) => s.type === 'WRK')).toHaveLength(2)
  })
})

describe('bijhouden', () => {
  it('geschiedenis per oefening, oudste eerst', () => {
    const h = historyFor('bankdrukken', [past(2, [done(65, 8)]), past(1, [done(60, 8)])])
    expect(h.map((s) => s[0].kg)).toEqual([60, 65])
  })
  it('voortgang en volume tellen alleen afgevinkte sets', () => {
    const w = past(1, [done(60, 10), { ...done(60, 10), done: false }])
    expect(progress(w)).toEqual({ done: 1, total: 2 })
    expect(workoutVolume(w)).toBe(600)
  })
  it('deload na 6 weken', () => {
    expect(deloadSuggested(0, [], 'Upper A', 6 * 7 * 86_400_000)).toBe(true)
    expect(deloadSuggested(0, [], 'Upper A', 5 * 7 * 86_400_000)).toBe(false)
  })
})
