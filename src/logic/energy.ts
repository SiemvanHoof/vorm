/**
 * Energie en macro's.
 * Bron van alle vaste getallen: de regels in de bouwprompt (Ten Haaf-formule, factoren, percentages).
 */
import type { Experience, Goal, Profile, Sex, SportType, Weekday } from './profile'

export const KJ_PER_KCAL = 4.184
export const KCAL_PER_KG_FAT = 7700
export const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9, alcohol: 7 } as const

/** Ten Haaf: RMR in kcal per dag. */
export function rmrKcal(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const kj = 49.94 * weightKg + 2459.053 * (heightCm / 100) - 34.014 * age + 799.257 * (sex === 'man' ? 1 : 0) + 122.502
  return kj / KJ_PER_KCAL
}

export const ACTIVITY = { licht: 1.5, actief: 1.7, zeer_actief: 1.9 } as const
export type ActivityLevel = keyof typeof ACTIVITY

/**
 * Activiteit per dag, zodat voetbaldagen meetellen:
 * geen sport = licht, gym / tennis / hardlopen = actief, voetbal = zeer actief.
 */
export function dayActivity(day: Weekday, gymDays: Weekday[], sports: Record<SportType, Weekday[]>): ActivityLevel {
  if (sports.voetbaltraining.includes(day) || sports.voetbalwedstrijd.includes(day)) return 'zeer_actief'
  if (gymDays.includes(day) || sports.tennis.includes(day) || sports.hardlopen.includes(day)) return 'actief'
  return 'licht'
}

/** Gemiddelde activiteitsfactor over de week. */
export function weeklyActivityFactor(gymDays: Weekday[], sports: Record<SportType, Weekday[]>): number {
  let sum = 0
  for (let d = 0; d < 7; d++) sum += ACTIVITY[dayActivity(d as Weekday, gymDays, sports)]
  return sum / 7
}

export function tdee(rmr: number, factor: number): number {
  return rmr * factor
}

export const CUT_RATE = { min: 0.005, default: 0.0075, max: 0.01 } as const
export const BULK_RATE = { min: 0.0025, max: 0.005 } as const
export const RECOMP_DEFICIT = { min: 0.05, default: 0.075, max: 0.1 } as const

/** Dagelijks tekort (kcal) voor een afvaltempo in fractie lichaamsgewicht per week. Nooit sneller dan 1%/week. */
export function cutDeficit(weightKg: number, ratePerWeek: number = CUT_RATE.default): number {
  const rate = Math.min(CUT_RATE.max, Math.max(CUT_RATE.min, ratePerWeek))
  return (rate * weightKg * KCAL_PER_KG_FAT) / 7
}

export interface Target {
  kcal: number
  /** Verwachte gewichtsverandering per week in kg (negatief = afvallen). */
  weeklyChangeKg: { min: number; max: number }
  flooredAtRmr: boolean
  /** Doel aangepast omdat iemand onder de 18 is. */
  minorAdjusted: boolean
}

export function calorieTarget(opts: {
  goal: Goal; tdee: number; rmr: number; weightKg: number; experience: Experience; age: number; cutRate?: number; recompDeficit?: number
}): Target {
  const { tdee: t, rmr, weightKg, experience, age } = opts
  let goal = opts.goal
  let minorAdjusted = false
  if (age < 18 && goal !== 'spiermassa') { goal = 'spiermassa'; minorAdjusted = true }

  let kcal: number
  let change: { min: number; max: number }
  if (goal === 'spiermassa') {
    kcal = t * (experience === 'beginner' ? 1.15 : 1.1)
    change = { min: BULK_RATE.min * weightKg, max: BULK_RATE.max * weightKg }
  } else if (goal === 'vetverlies') {
    const rate = Math.min(CUT_RATE.max, Math.max(CUT_RATE.min, opts.cutRate ?? CUT_RATE.default))
    kcal = t - cutDeficit(weightKg, rate)
    change = { min: -rate * weightKg, max: -rate * weightKg }
  } else {
    const d = Math.min(RECOMP_DEFICIT.max, Math.max(RECOMP_DEFICIT.min, opts.recompDeficit ?? RECOMP_DEFICIT.default))
    kcal = t * (1 - d)
    const kg = (t * d * 7) / KCAL_PER_KG_FAT
    change = { min: -kg, max: -kg }
  }
  const flooredAtRmr = kcal < rmr
  return { kcal: Math.max(kcal, rmr), weeklyChangeKg: change, flooredAtRmr, minorAdjusted }
}

export interface Macros {
  kcal: number
  proteinG: number
  fatG: number
  carbsG: number
  /** Aantal eiwitmomenten en gram per moment */
  proteinMoments: number
  proteinPerMomentG: number
}

/** Eiwit 1,8 g/kg (bij tekort 2,2), vet 25% kcal (min. 0,6 g/kg), koolhydraten = rest. */
export function macros(kcal: number, weightKg: number, inDeficit: boolean, mealsPerDay: number): Macros {
  const proteinG = (inDeficit ? 2.2 : 1.8) * weightKg
  const fatG = Math.max((0.25 * kcal) / KCAL_PER_G.fat, 0.6 * weightKg)
  const carbsG = Math.max(0, (kcal - proteinG * KCAL_PER_G.protein - fatG * KCAL_PER_G.fat) / KCAL_PER_G.carbs)
  const proteinMoments = Math.max(4, mealsPerDay)
  return { kcal, proteinG, fatG, carbsG, proteinMoments, proteinPerMomentG: proteinG / proteinMoments }
}

/** Alles in één keer uit een ingevuld profiel. */
export function planFromProfile(p: Profile, gymDays: Weekday[] = defaultGymDays(p.daysPerWeek)) {
  if (p.age === null || p.sex === null || p.heightCm === null || p.weightKg === null || p.goal === null || p.experience === null) return null
  const rmr = rmrKcal(p.weightKg, p.heightCm, p.age, p.sex)
  const factor = weeklyActivityFactor(gymDays, p.sports)
  const t = tdee(rmr, factor)
  const base = calorieTarget({ goal: p.goal, tdee: t, rmr, weightKg: p.weightKg, experience: p.experience, age: p.age })
  // Wekelijkse aanpassingen erbij, nooit onder je RMR
  const target = p.kcalAdjust ? { ...base, kcal: Math.max(rmr, base.kcal + p.kcalAdjust) } : base
  const effectiveGoal: Goal = target.minorAdjusted ? 'spiermassa' : p.goal
  const m = macros(target.kcal, p.weightKg, effectiveGoal !== 'spiermassa', p.mealsPerDay)
  return { rmr, factor, tdee: t, target, macros: m, effectiveGoal }
}

/** Voorlopige gymdagen tot het echte weekschema er is (stap 4). */
export function defaultGymDays(n: number): Weekday[] {
  const map: Record<number, Weekday[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }
  return map[n] ?? [0, 2, 4]
}
