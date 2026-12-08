/** Een workout loggen: sets vooraf invullen, vergelijken met vorige keer, deload. */
import { EXERCISE_BY_ID } from './exercises'
import type { Session } from './plan'
import { deloadSets, epley1RM, nextSessionAdvice, shouldDeload, volume, type WorkSet } from './training'

export type SetType = 'WU' | 'WRK' | 'DS'

export interface LoggedSet {
  type: SetType
  kg: number | null
  reps: number | null
  rpe: number | null
  done: boolean
  /** Tijdstip van afvinken (ms) */
  doneAt?: number
  /** Waarden van dezelfde set vorige keer (voor de pijltjes) */
  prevKg?: number
  prevReps?: number
}

export interface LoggedExercise {
  exerciseId: string
  note: string
  restSec: number
  reps: { min: number; max: number }
  rpe: { min: number; max: number }
  advice?: string
  sets: LoggedSet[]
}

export interface Workout {
  id?: number
  session: string
  startedAt: number
  finishedAt?: number
  deload?: boolean
  exercises: LoggedExercise[]
}

/** Werksets per eerdere sessie voor één oefening, oudste eerst. */
export function historyFor(exerciseId: string, workouts: Workout[]): WorkSet[][] {
  return [...workouts]
    .filter((w) => w.finishedAt)
    .sort((a, b) => a.startedAt - b.startedAt)
    .map((w) => w.exercises.filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets.filter((s) => s.type === 'WRK' && s.done && s.kg !== null && s.reps !== null)
        .map((s) => ({ kg: s.kg!, reps: s.reps!, rpe: s.rpe }))))
    .filter((s) => s.length > 0)
}

/** Rond af op 2,5 kg (halter) of 1 kg (rest). */
export const roundKg = (kg: number, step = 2.5) => Math.max(0, Math.round(kg / step) * step)

/** Warming-up: 50% en 70% van het werkgewicht. */
export function warmupKgs(workKg: number, count: number): number[] {
  const pct = count === 1 ? [0.6] : [0.5, 0.7]
  return pct.slice(0, count).map((p) => roundKg(workKg * p))
}

export function createWorkout(session: Session, past: Workout[], deload = false, now = Date.now()): Workout {
  return {
    session: session.name,
    startedAt: now,
    deload,
    exercises: session.exercises.map((p) => {
      const ex = EXERCISE_BY_ID[p.exerciseId]
      const hist = historyFor(p.exerciseId, past)
      const last = hist[hist.length - 1] ?? []
      const advice = nextSessionAdvice(hist, ex.kind, ex.equipment)
      const nSets = deload ? deloadSets(p.sets) : p.sets
      const kg = advice.reason === 'start' ? null : advice.kg
      const work: LoggedSet[] = Array.from({ length: nSets }, (_, i) => ({
        type: 'WRK', kg, reps: advice.reason === 'start' ? null : advice.repsTarget, rpe: null, done: false,
        prevKg: last[i]?.kg, prevReps: last[i]?.reps,
      }))
      const warm: LoggedSet[] = kg && p.warmupSets
        ? warmupKgs(kg, p.warmupSets).map((w) => ({ type: 'WU', kg: w, reps: 8, rpe: null, done: false }))
        : Array.from({ length: kg ? 0 : p.warmupSets }, () => ({ type: 'WU' as const, kg: null, reps: 8, rpe: null, done: false }))
      return {
        exerciseId: p.exerciseId, note: '', restSec: p.restSec, reps: p.reps, rpe: p.rpe,
        advice: deload ? 'Deload-week: helft van de sets, zelfde gewicht. Herstel = groei.' : advice.uitleg,
        sets: [...warm, ...work],
      }
    }),
  }
}

/** Voortgang: afgevinkte sets / alle sets. */
export function progress(w: Workout): { done: number; total: number } {
  const all = w.exercises.flatMap((e) => e.sets)
  return { done: all.filter((s) => s.done).length, total: all.length }
}

/** Totaal volume van afgevinkte werk- en dropsets. */
export function workoutVolume(w: Workout): number {
  return volume(w.exercises.flatMap((e) => e.sets.filter((s) => s.done && s.type !== 'WU' && s.kg !== null && s.reps !== null)
    .map((s) => ({ kg: s.kg!, reps: s.reps! }))))
}

/** Beste geschatte 1RM per oefening over alle workouts. */
export function best1RM(exerciseId: string, workouts: Workout[]): number {
  let best = 0
  for (const w of workouts) for (const e of w.exercises) if (e.exerciseId === exerciseId)
    for (const s of e.sets) if (s.done && s.type === 'WRK' && s.kg && s.reps) best = Math.max(best, epley1RM(s.kg, s.reps))
  return best
}

const WEEK_MS = 7 * 86_400_000

/** Deload voorstellen na 6 weken sinds start/vorige deload, of na 2× dalend volume voor dezelfde sessie. */
export function deloadSuggested(sinceMs: number, workouts: Workout[], sessionName: string, now = Date.now()): boolean {
  const weeks = Math.floor((now - sinceMs) / WEEK_MS)
  const perf = workouts.filter((w) => w.finishedAt && w.session === sessionName && !w.deload)
    .sort((a, b) => a.startedAt - b.startedAt).map(workoutVolume)
  return shouldDeload(weeks, perf)
}
