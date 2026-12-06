/** Boodschappenlijst voor een week, gegroepeerd per afdeling. */
import { AFDELING_ORDER, FOOD, type Afdeling } from '../data/foods'
import type { MenuDay } from './menu'

export interface ShopItem { food: string; g: number; label: string; product: string }
export interface ShopGroup { afdeling: Afdeling; items: ShopItem[] }

const LIQUID = new Set(['melk', 'sojadrink'])
const nl = (n: number, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d })

export function amountLabel(food: string, g: number): string {
  const f = FOOD[food]
  if (f.pantry) return 'check voorraad'
  if (f.group === 'vers-kruid') {
    const bosjes = Math.max(1, Math.ceil(g / 25))
    return `${bosjes} ${bosjes === 1 ? 'bosje' : 'bosjes'}`
  }
  if (f.unit) {
    const n = Math.ceil(g / f.unit.g - 1e-9)
    return `${n} ${n === 1 ? f.unit.name : f.unit.plural}`
  }
  if (LIQUID.has(food)) {
    const l = Math.ceil(g / 250) * 0.25
    return `${nl(l, 2)} liter`
  }
  const rounded = g < 200 ? Math.ceil(g / 10) * 10 : Math.ceil(g / 50) * 50
  return rounded >= 1000 ? `${nl(rounded / 1000, 2)} kg` : `${rounded} g`
}

export function shoppingList(days: MenuDay[]): ShopGroup[] {
  const totals = new Map<string, number>()
  for (const d of days) for (const m of d.meals) for (const i of m.ingredients) {
    if (i.g > 0) totals.set(i.food, (totals.get(i.food) ?? 0) + i.g)
  }
  const groups = new Map<Afdeling, ShopItem[]>()
  for (const [food, g] of totals) {
    const f = FOOD[food]
    const arr = groups.get(f.afdeling) ?? []
    arr.push({ food, g, label: amountLabel(food, g), product: f.jumbo })
    groups.set(f.afdeling, arr)
  }
  return AFDELING_ORDER.filter((a) => groups.has(a))
    .map((afdeling) => ({ afdeling, items: groups.get(afdeling)!.sort((a, b) => FOOD[a.food].name.localeCompare(FOOD[b.food].name)) }))
}

/** Tekst om te delen (bijv. via WhatsApp). */
export function shareText(groups: ShopGroup[], title: string): string {
  return [title, '', ...groups.flatMap((g) => [`*${g.afdeling}*`, ...g.items.map((i) => `- ${i.product}: ${i.label}`), ''])].join('\n').trim()
}
