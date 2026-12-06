/** Trainingsregels: volume, herhalingen, rust, progressie, deload, 1RM. */
import type { Experience } from './profile'

export type ExerciseKind = 'samengesteld' | 'isolatie'
export type Equipment = 'halterstang' | 'dumbbell' | 'machine' | 'kabel' | 'lichaamsgewicht' | 'kettlebell' | 'elastiek'

/** Indeling per aantal trainingsdagen. */
export const SPLITS: Record<number, string[]> = {
  2: ['Full body A', 'Full body B'],
  3: ['Full body A', 'Full body B', 'Full body C'],
  4: ['Upper A', 'Lower A', 'Upper B', 'Lower B'],
  5: ['Upper', 'Lower', 'Push', 'Pull', 'Legs'],
  6: ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'],
}

export const BASE_WEEKLY_SETS: Record<Experience, number> = { beginner: 10, gemiddeld: 14, gevorderd: 18 }
export const FOCUS_EXTRA_SETS = 4
export const MAX_SETS_PER_MUSCLE_PER_SESSION = 10
export const MIN_FREQUENCY_PER_WEEK = 2

export function weeklySetTarget(experience: Experience, isFocus: boolean): number {
  return BASE_WEEKLY_SETS[experience] + (isFocus ? FOCUS_EXTRA_SETS : 0)
}

/** Fractioneel tellen: directe spier = 1 set, meehelpende spier = 0,5 set. */
export function countSets(entries: { primary: string[]; secondary: string[]; sets: number }[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const e of entries) {
    for (const m of e.primary) out[m] = (out[m] ?? 0) + e.sets
    for (const m of e.secondary) out[m] = (out[m] ?? 0) + e.sets * 0.5
  }
  return out
}

export const REP_RANGE: Record<ExerciseKind, { min: number; max: number }> = {
  samengesteld: { min: 6, max: 10 },
  isolatie: { min: 10, max: 20 },
}
export const RPE_RANGE: Record<ExerciseKind, { min: number; max: number }> = {
  samengesteld: { min: 7, max: 9 }, // 1–3 RIR
  isolatie: { min: 8, max: 10 }, // 0–2 RIR
}
/** Rust in seconden. */
export const REST: Record<ExerciseKind, { min: number; max: number }> = {
  samengesteld: { min: 120, max: 180 },
  isolatie: { min: 90, max: 120 },
}

/** RIR (herhalingen over) ↔ RPE. */
export const rpeToRir = (rpe: number) => 10 - rpe

/** Gewichtsstap: halterstang +2,5 kg, dumbbell +2 kg, overige isolatie +1 kg. */
export function weightIncrement(kind: ExerciseKind, equipment: Equipment): number {
  if (equipment === 'halterstang') return 2.5
  if (equipment === 'dumbbell') return 2
  return kind === 'isolatie' ? 1 : 2.5
}

export interface WorkSet { kg: number; reps: number; rpe: number | null }

export interface Advice {
  kg: number
  repsTarget: number
  reason: 'omhoog' | 'zelfde' | 'omlaag' | 'start'
  uitleg: string
}

/**
 * Dubbele progressie.
 * - Alle werksets op de bovenkant van het bereik bij (of onder) de doel-RPE → gewicht omhoog, terug naar onderkant.
 * - Twee sessies achter elkaar minder herhalingen dan de sessie ervoor → een stap lichter.
 * - Anders: zelfde gewicht, probeer meer herhalingen.
 * `history` = werksets per sessie, oudste eerst.
 */
export function nextSessionAdvice(history: WorkSet[][], kind: ExerciseKind, equipment: Equipment): Advice {
  const range = REP_RANGE[kind]
  const rpeMax = RPE_RANGE[kind].max
  const inc = weightIncrement(kind, equipment)
  const last = history[history.length - 1]
  if (!last || last.length === 0) return { kg: 0, repsTarget: range.min, reason: 'start', uitleg: 'Kies een gewicht waarmee je de onderkant van het bereik haalt met nog 2–3 herhalingen over.' }

  const kg = Math.max(...last.map((s) => s.kg))
  const allTop = last.every((s) => s.reps >= range.max && (s.rpe === null || s.rpe <= rpeMax))
  if (allTop) return { kg: kg + inc, repsTarget: range.min, reason: 'omhoog', uitleg: `Alle sets ${range.max} herhalingen gehaald: +${String(inc).replace('.', ',')} kg en terug naar ${range.min}.` }

  const total = (s: WorkSet[]) => s.reduce((a, b) => a + b.reps, 0)
  if (history.length >= 3) {
    const [a, b, c] = history.slice(-3)
    if (total(b) < total(a) && total(c) < total(b)) {
      return { kg: Math.max(0, kg - inc), repsTarget: range.min, reason: 'omlaag', uitleg: 'Twee keer achter elkaar minder herhalingen: een stap lichter om weer op te bouwen.' }
    }
  }
  const minReps = Math.min(...last.map((s) => s.reps))
  return { kg, repsTarget: Math.min(range.max, minReps + 1), reason: 'zelfde', uitleg: 'Zelfde gewicht, probeer in elke set één herhaling meer.' }
}

export const DELOAD_AFTER_WEEKS = 6
/** Deload voorstellen na 6 weken of na 2 sessies op rij met dalende prestaties. */
export function shouldDeload(weeksSinceDeload: number, recentPerformance: number[]): boolean {
  if (weeksSinceDeload >= DELOAD_AFTER_WEEKS) return true
  const p = recentPerformance.slice(-3)
  return p.length === 3 && p[1] < p[0] && p[2] < p[1]
}

/** Deload-week: 50% van de sets (minimaal 1). */
export const deloadSets = (sets: number) => Math.max(1, Math.round(sets * 0.5))

/** Geschatte 1RM volgens Epley. */
export function epley1RM(kg: number, reps: number): number {
  if (reps <= 0) return 0
  return reps === 1 ? kg : kg * (1 + reps / 30)
}

/** Volume = som van kg × reps. */
export const volume = (sets: { kg: number; reps: number }[]) => sets.reduce((a, s) => a + s.kg * s.reps, 0)
