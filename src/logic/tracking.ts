/** Gewicht bijhouden en wekelijks bijsturen. */
import { KCAL_PER_KG_FAT } from './energy'

export interface WeighIn { date: string; kg: number } // date = yyyy-mm-dd

const dayMs = 86_400_000
const toDay = (d: string) => Math.floor(new Date(d + 'T00:00:00Z').getTime() / dayMs)

/** 7-daags gemiddelde per meetdag (gemiddelde van alle metingen in de 7 dagen t/m die dag). */
export function rollingAverage(weighIns: WeighIn[], windowDays = 7): { date: string; avg: number }[] {
  const sorted = [...weighIns].sort((a, b) => a.date.localeCompare(b.date))
  return sorted.map((w) => {
    const end = toDay(w.date)
    const inWin = sorted.filter((x) => toDay(x.date) > end - windowDays && toDay(x.date) <= end)
    return { date: w.date, avg: inWin.reduce((a, b) => a + b.kg, 0) / inWin.length }
  })
}

/** Echte TDEE ≈ gemiddelde inname − (Δ gemiddeld gewicht per week × 7700 / 7). */
export function observedTdee(avgIntakeKcal: number, weeklyAvgWeightChangeKg: number): number {
  return avgIntakeKcal - (weeklyAvgWeightChangeKg * KCAL_PER_KG_FAT) / 7
}

export const MAX_WEEKLY_ADJUST = 150
export const ADAPT_FROM_WEEK = 3

export interface Adjustment { newTarget: number; change: number; uitleg: string }

/**
 * Pas het kcal-doel aan naar wat je echt nodig hebt, met maximaal ±150 kcal per week.
 * `idealTarget` = doel berekend met de echte TDEE (zelfde regels als bij de start).
 */
export function weeklyAdjustment(opts: {
  week: number; currentTarget: number; idealTarget: number; rmr: number
  weeklyChangeKg: number; plannedChangeKg: { min: number; max: number }
}): Adjustment {
  const { week, currentTarget, idealTarget, rmr, weeklyChangeKg, plannedChangeKg } = opts
  if (week < ADAPT_FROM_WEEK) {
    return { newTarget: currentTarget, change: 0, uitleg: 'De eerste twee weken verzamelen we gegevens; je doel blijft gelijk.' }
  }
  const raw = Math.max(-MAX_WEEKLY_ADJUST, Math.min(MAX_WEEKLY_ADJUST, idealTarget - currentTarget))
  const newTarget = Math.max(rmr, currentTarget + raw)
  const change = Math.round(newTarget - currentTarget)
  const kg = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2).replace('.', ',')} kg`
  const abs = (n: number) => `${Math.abs(n).toFixed(2).replace('.', ',')} kg`
  const wantGain = plannedChangeKg.max > 0
  const dir = `${Math.abs(change)} kcal ${change > 0 ? 'omhoog' : 'omlaag'}`
  let uitleg: string
  if (change === 0) uitleg = `Je gewicht veranderde ${kg(weeklyChangeKg)} per week, zoals gepland; je doel blijft gelijk.`
  else if (weeklyChangeKg > plannedChangeKg.max) uitleg = wantGain
    ? `Je kwam ${abs(weeklyChangeKg)} per week aan, sneller dan gepland. Dan komt er ook meer vet bij, dus je doel gaat ${dir}.`
    : weeklyChangeKg >= 0
      ? `Je gewicht ging niet omlaag (${kg(weeklyChangeKg)} per week), dus je doel gaat ${dir}.`
      : `Je viel ${abs(weeklyChangeKg)} per week af, langzamer dan gepland, dus je doel gaat ${dir}.`
  else if (weeklyChangeKg < plannedChangeKg.min) uitleg = wantGain
    ? weeklyChangeKg <= 0
      ? `Je wilt aankomen, maar je gewicht ging ${abs(weeklyChangeKg)} per week omlaag. Je doel gaat ${dir}.`
      : `Je kwam ${abs(weeklyChangeKg)} per week aan, langzamer dan gepland, dus je doel gaat ${dir}.`
    : `Je viel ${abs(weeklyChangeKg)} per week af, sneller dan gepland, dus je doel gaat ${dir}.`
  else uitleg = `Je verbruik blijkt ${change > 0 ? 'hoger' : 'lager'} dan geschat, dus je doel gaat ${dir}.`
  return { newTarget, change, uitleg }
}
