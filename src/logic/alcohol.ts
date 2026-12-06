/** Uitgaan: kcal van drankjes en het verdelen van het overschot over de dagen erna. */

export type DrinkType = 'bier' | 'wijn' | 'mix' | 'shot'

/** Standaardwaarden (aanpasbaar in de app). Mixdrankje: 150–200 kcal → midden 175. */
export const DEFAULT_DRINK_KCAL: Record<DrinkType, number> = { bier: 100, wijn: 85, mix: 175, shot: 70 }

export const ALCOHOL_KCAL_PER_G = 7
export const MAX_WEEK_SHARE = 0.15 // max. 10–15% van het weekbudget; bovengrens
export const MAX_CUT_PER_DAY = 300
export const HIGH_DRINK_COUNT = 10

export function drinksKcal(counts: Partial<Record<DrinkType, number>>, kcal = DEFAULT_DRINK_KCAL): number {
  return (Object.keys(counts) as DrinkType[]).reduce((sum, t) => sum + (counts[t] ?? 0) * kcal[t], 0)
}

export const totalDrinks = (counts: Partial<Record<DrinkType, number>>) =>
  Object.values(counts).reduce((a, b) => a + (b ?? 0), 0)

export interface Rebalance {
  /** kcal minder per dag, index 0 = dag ná het uitgaan */
  perDay: number[]
  compensated: number
  notCompensated: number
}

/**
 * Verdeel het overschot: vooral de volgende dag, zo nodig 1–2 dagen daarna.
 * Grenzen: max. 15% van het weekbudget, max. 300 kcal per dag, nooit onder RMR.
 * `dayTargets` = kcal-doelen van de dagen ná het uitgaan (max. 3 worden gebruikt).
 */
export function rebalance(extraKcal: number, weekBudget: number, dayTargets: number[], rmr: number): Rebalance {
  let left = Math.min(extraKcal, MAX_WEEK_SHARE * weekBudget)
  const perDay: number[] = []
  for (const target of dayTargets.slice(0, 3)) {
    const room = Math.max(0, Math.min(MAX_CUT_PER_DAY, target - rmr))
    const cut = Math.round(Math.min(left, room))
    perDay.push(cut)
    left -= cut
  }
  const compensated = perDay.reduce((a, b) => a + b, 0)
  return { perDay, compensated, notCompensated: Math.round(extraKcal - compensated) }
}
