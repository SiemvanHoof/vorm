/**
 * Uitgaan: verwachte/echte drankjes → kcal-overschot → kleinere porties op de dagen erna.
 * Alleen PORTIES van gerechten die al op het menu staan worden kleiner (vooral koolhydraten en vet).
 * Nooit gerechten vervangen of ingrediënten toevoegen; eiwit blijft op doel.
 */
import { FOOD } from '../data/foods'
import { DEFAULT_DRINK_KCAL, HIGH_DRINK_COUNT, drinksKcal, rebalance, totalDrinks, type DrinkType } from './alcohol'
import { PROTEIN_MARGIN_G, addDays, dayMacros, type MenuDay, type MenuIngredient } from './menu'
import type { Profile } from './profile'

export type Counts = Partial<Record<DrinkType, number>>
export interface OutEntry { expected: Counts; actual?: Counts }
export type OutPlan = Record<string, OutEntry> // datum → drankjes

const TYPE_MAP: Record<string, DrinkType> = { Bier: 'bier', Wijn: 'wijn', Mixdrankjes: 'mix', Shotjes: 'shot' }

/** Verwachte drankjes uit de vragenlijst, eerlijk verdeeld over de gekozen soorten. */
export function profileDrinks(p: Profile): Counts {
  const types = p.outDrinkTypes.map((t) => TYPE_MAP[t]).filter(Boolean)
  if (!types.length) return { bier: p.outDrinks }
  const base = Math.floor(p.outDrinks / types.length)
  const rest = p.outDrinks % types.length
  return Object.fromEntries(types.map((t, i) => [t, base + (i < rest ? 1 : 0)]))
}

/** Standaard uitgaansdagen van deze week uit de vragenlijst (overschrijfbaar in de app). */
export function defaultOutPlan(p: Profile, monday: string): OutPlan {
  if (!p.outFrequency || p.outFrequency === 'nooit') return {}
  return Object.fromEntries(p.outDays.map((d) => [addDays(monday, d), { expected: profileDrinks(p) }]))
}

/** kcal minder per datum, uit alle uitgaansavonden. Telt de echte drankjes, anders de verwachte. */
export function cutsPerDay(plan: OutPlan, dayKcal: number, rmr: number, kcalPerDrink = DEFAULT_DRINK_KCAL): Record<string, number> {
  const cuts: Record<string, number> = {}
  for (const date of Object.keys(plan).sort()) {
    const e = plan[date]
    const extra = drinksKcal(e.actual ?? e.expected, kcalPerDrink)
    if (extra <= 0) continue
    const next = [1, 2, 3].map((n) => addDays(date, n))
    // Wat al gekort wordt op die dagen telt mee voor de 300-grens
    const targets = next.map((d) => dayKcal - (cuts[d] ?? 0))
    const r = rebalance(extra, dayKcal * 7, targets, rmr)
    r.perDay.forEach((c, i) => { if (c > 0) cuts[next[i]] = (cuts[next[i]] ?? 0) + c })
  }
  return cuts
}

const stepOf = (i: MenuIngredient) => { const f = FOOD[i.food]; return f.unit ? f.unit.g : (f.step ?? 5) }

/**
 * Maakt porties kleiner tot `kcal` eraf is. Volgorde: vet, dan koolhydraten (rijst/pasta/aardappel), dan brood e.d.
 * Eiwit blijft binnen de marge van je doel: met `targetProtein` mag het eiwit zakken tot net boven (doel − 10 g).
 */
export function applyCut(day: MenuDay, kcal: number, targetProtein?: number): MenuDay {
  if (kcal <= 0) return day
  const maxProteinDrop = targetProtein === undefined ? 4 : Math.max(2, dayMacros(day).p - (targetProtein - PROTEIN_MARGIN_G) - 1)
  const out: MenuDay = { ...day, meals: day.meals.map((m) => ({ ...m, ingredients: m.ingredients.map((i) => ({ ...i })) })) }
  const all = out.meals.flatMap((m) => m.ingredients)
  const original = new Map(all.map((i) => [i, i.g]))
  const reducible = all.filter((i) => i.role === 'f' || i.role === 'c' || (i.extra && FOOD[i.food].p < 5))
  // Eerst pure vetten, dan koolhydraatbronnen met het minste eiwit per kcal (rijst, aardappel) en pas daarna brood
  const rank = (i: MenuIngredient) => (FOOD[i.food].f > 50 ? 0 : 1 + FOOD[i.food].p / Math.max(1, FOOD[i.food].kcal) * 10 + (FOOD[i.food].unit ? 1 : 0))
  let removed = 0, proteinRemoved = 0
  for (let guard = 0; guard < 200 && removed < kcal; guard++) {
    const options = reducible
      .filter((i) => i.g - stepOf(i) >= Math.max(stepOf(i), original.get(i)! * 0.4) || (i.extra && i.g - stepOf(i) >= 0))
      .filter((i) => proteinRemoved + (FOOD[i.food].p * stepOf(i)) / 100 <= maxProteinDrop)
      .sort((a, b) => rank(a) - rank(b) || FOOD[b.food].kcal * b.g - FOOD[a.food].kcal * a.g)
    const pick = options[0]
    if (!pick) break
    const stepKcal = (FOOD[pick.food].kcal * stepOf(pick)) / 100
    // Niet ver doorschieten: stop als deze stap meer dan de helft te veel zou weghalen
    if (removed + stepKcal > kcal + stepKcal / 2 && removed > 0) break
    pick.g -= stepOf(pick)
    removed += stepKcal
    proteinRemoved += (FOOD[pick.food].p * stepOf(pick)) / 100
  }
  for (const i of all) {
    const diff = original.get(i)! - i.g
    if (diff > 0) i.cut = (i.cut ?? 0) + diff
  }
  return out
}

/** Badge-tekst bij een ingrediënt, bijv. '−25 g rijst' of '−1 snee'. */
export function cutBadge(i: MenuIngredient): string | null {
  if (!i.cut) return null
  const f = FOOD[i.food]
  if (f.unit) {
    const n = Math.round(i.cut / f.unit.g)
    return `−${n} ${n === 1 ? f.unit.name : f.unit.plural}`
  }
  return `−${Math.round(i.cut)} g ${f.name}`
}

export const OUT_CHECKLIST = [
  'Vooraf een eiwitrijke maaltijd',
  'Tussen de drankjes door water',
  'Voor het slapen: eiwitrijke snack (bijv. kwark) + een groot glas water',
]

export const isHighDrinking = (c: Counts) => totalDrinks(c) > HIGH_DRINK_COUNT
export const TRIMBOS_URL = 'https://www.trimbos.nl/'
