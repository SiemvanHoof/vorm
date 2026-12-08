/** Alles wat de vragenlijst oplevert. */

export type Sex = 'man' | 'vrouw'
export type Goal = 'spiermassa' | 'vetverlies' | 'recomp'
export type Experience = 'beginner' | 'gemiddeld' | 'gevorderd'
export type Location = 'gym' | 'thuis'
export type OutFrequency = 'nooit' | 'maandelijks' | 'wekelijks' | 'vaker'
export type CookingLevel = 'basis' | 'gemiddeld' | 'goed'
export type Budget = 'krap' | 'gemiddeld' | 'ruim'
export type SportType = 'voetbaltraining' | 'voetbalwedstrijd' | 'tennis' | 'hardlopen'

/** 0 = maandag … 6 = zondag */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
export const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'] as const
export const WEEKDAYS_LONG = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'] as const

export interface Profile {
  age: number | null
  sex: Sex | null
  heightCm: number | null
  weightKg: number | null
  bodyFat: string | null // id van een bereik, of 'onbekend'
  goal: Goal | null
  targetDate: string // yyyy-mm-dd
  focus: string[]
  experience: Experience | null
  daysPerWeek: number
  minutesPerSession: number
  location: Location | null
  equipment: string[]
  sports: Record<SportType, Weekday[]>
  injuries: string[]
  injuryNote: string
  sleepHours: number
  outFrequency: OutFrequency | null
  outDays: Weekday[]
  outDrinks: number
  outDrinkTypes: string[]
  dislikes: string[]
  allergies: string[]
  diet: string
  mealsPerDay: number
  cookingLevel: CookingLevel | null
  budget: Budget | null
  /** Dagen met school (0 = maandag) */
  schoolDays?: Weekday[]
  /** Dagen met werk */
  workDays?: Weekday[]
  /** Max. minuten voor ontbijt op school-/werkdagen */
  busyBreakfastMax?: number
  completedAt?: string
  /** Voornaam voor de begroeting (optioneel) */
  name?: string
  /** Opgetelde wekelijkse aanpassingen van je kcal-doel (vanaf week 3, max. ±150 per week) */
  kcalAdjust?: number
}

/** Standaard streefdatum: 1 juni van de eerstvolgende zomer. */
export function defaultTargetDate(today = new Date()): string {
  const year = today.getMonth() >= 5 ? today.getFullYear() + 1 : today.getFullYear()
  return `${year}-06-01`
}

export function emptyProfile(): Profile {
  return {
    age: null, sex: null, heightCm: null, weightKg: null, bodyFat: null, goal: null,
    targetDate: defaultTargetDate(), focus: [], experience: null,
    daysPerWeek: 4, minutesPerSession: 60, location: null, equipment: [],
    sports: { voetbaltraining: [], voetbalwedstrijd: [], tennis: [], hardlopen: [] },
    injuries: [], injuryNote: '', sleepHours: 7.5,
    outFrequency: null, outDays: [], outDrinks: 4, outDrinkTypes: [],
    dislikes: [], allergies: [], diet: 'geen', mealsPerDay: 4, cookingLevel: null, budget: null,
    schoolDays: [], workDays: [], busyBreakfastMax: 5,
  }
}

/** Vetpercentage-bereiken per geslacht (schattingen om te kiezen, geen meting). */
export const BODY_FAT_RANGES: Record<Sex, { id: string; label: string; level: number; desc: string }[]> = {
  man: [
    { id: 'm1', label: '8–11%', level: 0, desc: 'Sixpack duidelijk zichtbaar, aderen op armen' },
    { id: 'm2', label: '12–15%', level: 1, desc: 'Bovenste buikspieren zichtbaar, strak' },
    { id: 'm3', label: '16–19%', level: 2, desc: 'Vlak, maar geen lijnen op de buik' },
    { id: 'm4', label: '20–24%', level: 3, desc: 'Zacht rond de buik en zij' },
    { id: 'm5', label: '25–30%', level: 4, desc: 'Duidelijk buikje' },
    { id: 'm6', label: '30%+', level: 5, desc: 'Ronde buik, weinig vorm zichtbaar' },
  ],
  vrouw: [
    { id: 'v1', label: '15–19%', level: 0, desc: 'Buikspieren zichtbaar, heel strak' },
    { id: 'v2', label: '20–24%', level: 1, desc: 'Strak, lichte lijnen op de buik' },
    { id: 'v3', label: '25–29%', level: 2, desc: 'Vlak tot licht zacht' },
    { id: 'v4', label: '30–34%', level: 3, desc: 'Zacht rond buik en heupen' },
    { id: 'v5', label: '35–39%', level: 4, desc: 'Duidelijk ronder' },
    { id: 'v6', label: '40%+', level: 5, desc: 'Rond, weinig vorm zichtbaar' },
  ],
}

/** BMI = kg / m². */
export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100
  return weightKg / (m * m)
}

export const MIN_AGE = 14
export const MAX_AGE = 80

/** Onder de 18 geen tekort-plan: dan alleen 'spiermassa'. */
export function deficitAllowed(age: number | null): boolean {
  return age !== null && age >= 18
}

/** Accepteert '72,5' en '72.5'. Geeft null bij ongeldige invoer. */
export function parseDecimal(input: string): number | null {
  const n = Number(input.replace(',', '.').trim())
  return input.trim() !== '' && Number.isFinite(n) ? n : null
}

export function inRange(v: number | null, min: number, max: number): boolean {
  return v !== null && v >= min && v <= max
}

/** Drukke dag = school of werk: snel ontbijt, lunch en tussendoor om mee te nemen. */
export function isBusyDay(p: Pick<Profile, 'schoolDays' | 'workDays'>, day: Weekday): boolean {
  return (p.schoolDays ?? []).includes(day) || (p.workDays ?? []).includes(day)
}
