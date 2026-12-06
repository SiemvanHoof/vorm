import { describe, expect, it } from 'vitest'
import { FOOD } from '../data/foods'
import { RECIPE, RECIPES } from '../data/recipes'
import { buildWeek, candidatesFor, mealSlots, withinMargin, type DayContext } from './menu'

const none = { allergies: [], diet: 'geen', dislikes: [] }
const busy: DayContext = { busy: true, breakfastMax: 5 }
const free: DayContext = { busy: false, breakfastMax: 5 }
const upfront = RECIPES.filter((r) => r.busyOnly).map((r) => r.id)

describe('Upfront', () => {
  it('etiketwaarden kloppen met de kcal (4·E + 4·K + 9·V binnen 10%)', () => {
    for (const id of ['upfront-oats', 'upfront-oats-choco', 'upfront-granola', 'upfront-rijstpudding', 'upfront-reep', 'upfront-reep-vegan', 'upfront-chiapudding', 'upfront-baked-oats', 'upfront-milkshake', 'upfront-reep-pinda', 'upfront-jerky']) {
      const f = FOOD[id]
      expect(Math.abs(f.p * 4 + f.c * 4 + f.f * 9 - f.kcal) / f.kcal, id).toBeLessThan(0.1)
    }
  })
  it('op gewone dagen nooit Upfront', () => {
    for (const type of ['ontbijt', 'tussendoor'] as const) {
      expect(candidatesFor(type, none, free).some((c) => c.recipe.busyOnly)).toBe(false)
    }
    const week = buildWeek('2027-01-04', mealSlots(4), { kcal: 2800, protein: 150 }, none, {}, () => free)
    expect(week.flatMap((d) => d.meals).some((m) => upfront.includes(m.recipeId))).toBe(false)
  })
  it('op school- en werkdagen kan Upfront gekozen worden', () => {
    expect(candidatesFor('ontbijt', none, busy).some((c) => c.recipe.busyOnly)).toBe(true)
    expect(candidatesFor('tussendoor', none, busy).some((c) => c.recipe.busyOnly)).toBe(true)
  })
  it('allergie (bijv. melk) sluit Upfront-oats uit', () => {
    const c = candidatesFor('ontbijt', { ...none, allergies: ['Melk (koemelkeiwit)'] }, busy)
    expect(c.some((x) => x.recipe.id === 'upfront-oats-banaan')).toBe(false)
  })
  it('week met Upfront op drukke dagen blijft binnen de marges', () => {
    const t = { kcal: 2800, protein: 150 }
    const week = buildWeek('2027-01-04', mealSlots(4), t, none, {}, (i) => (i < 5 ? busy : free))
    for (const d of week) expect(withinMargin(d, t)).toBe(true)
  })
  it('webshopproducten staan met hun winkel in de naam', () => {
    for (const f of Object.values(FOOD).filter((x) => x.group === 'upfront')) expect(f.jumbo).toMatch(/\((AH|upfront\.nl)\)$/)
  })
  it('Upfront-ontbijt is snel (≤ 5 min)', () => {
    for (const id of upfront) if (RECIPE[id].meal === 'ontbijt') expect(RECIPE[id].minutes).toBeLessThanOrEqual(5)
  })
})
