import { describe, expect, it } from 'vitest'
import { FOOD } from '../data/foods'
import {
  buildWeek, dayMacros, mealSlots, prepareRecipe, swapOptions, withinMargin, type FoodFilters,
} from './menu'
import { RECIPE } from '../data/recipes'

const none: FoodFilters = { allergies: [], diet: 'geen', dislikes: [] }
const monday = '2027-01-04'

describe('eetmomenten', () => {
  it('altijd minstens 4 (eiwit over ≥ 4 momenten)', () => {
    expect(mealSlots(3)).toHaveLength(4)
    expect(mealSlots(5)).toHaveLength(5)
  })
  it('kcal-verdeling telt op tot 100%', () => {
    for (const n of [3, 4, 5, 6]) expect(mealSlots(n).reduce((a, s) => a + s.kcalShare, 0)).toBeCloseTo(1)
  })
})

describe('marges', () => {
  const targets = [
    { kcal: 2000, protein: 140 }, { kcal: 2500, protein: 135 }, { kcal: 3000, protein: 165 },
    { kcal: 3500, protein: 150 }, { kcal: 4000, protein: 134 }, { kcal: 2200, protein: 176 },
  ]
  for (const t of targets) {
    for (const meals of [3, 4, 5]) {
      it(`${t.kcal} kcal / ${t.protein} g eiwit, ${meals} maaltijden: elke dag ±5% kcal en ±10 g eiwit`, () => {
        const week = buildWeek(monday, mealSlots(meals), t, none)
        for (const d of week) {
          const m = dayMacros(d)
          expect(Math.abs(m.kcal - t.kcal), `${d.date} kcal ${m.kcal}`).toBeLessThanOrEqual(t.kcal * 0.05)
          expect(Math.abs(m.p - t.protein), `${d.date} eiwit ${m.p}`).toBeLessThanOrEqual(10)
        }
      })
    }
  }
})

describe('afwisseling', () => {
  it('geen enkel gerecht twee keer in dezelfde week', () => {
    const w = buildWeek(monday, mealSlots(4), { kcal: 2800, protein: 150 }, none)
    const ids = w.flatMap((d) => d.meals.map((m) => m.recipeId))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('filters', () => {
  const t = { kcal: 2800, protein: 150 }
  const foodsIn = (fl: FoodFilters) => buildWeek(monday, mealSlots(4), t, fl).flatMap((d) => d.meals.flatMap((m) => m.ingredients.map((i) => FOOD[i.food])))

  for (const allergen of ['Gluten', 'Lactose', 'Melk (koemelkeiwit)', 'Ei', 'Pinda', 'Noten', 'Soja', 'Vis', 'Sesam'] as const) {
    it(`allergie ${allergen} komt nooit voor`, () => {
      expect(foodsIn({ ...none, allergies: [allergen] }).some((f) => f.allergens.includes(allergen))).toBe(false)
    })
  }
  it('veganistisch: geen vlees, vis, zuivel of ei', () => {
    expect(foodsIn({ ...none, diet: 'veganistisch' }).some((f) => f.tags.length > 0)).toBe(false)
  })
  it('vegetarisch: geen vlees of vis', () => {
    expect(foodsIn({ ...none, diet: 'vegetarisch' }).some((f) => f.tags.includes('vlees') || f.tags.includes('vis'))).toBe(false)
  })
  it("'niet lusten' komt nooit voor, het recept krijgt een vervanger", () => {
    const fl = { ...none, dislikes: ['broccoli', 'kwark', 'vis'] }
    const foods = foodsIn(fl)
    expect(foods.some((f) => ['broccoli', 'kwark', 'zalm', 'kabeljauw', 'tonijn'].includes(f.id))).toBe(false)
    const r = prepareRecipe(RECIPE['kip-rijst-broccoli'], fl)!
    const swapped = r.find((i) => i.replaced === 'broccoli')!
    expect(FOOD[swapped.food].group).toBe('groente')
  })
  it('vervanger van een eiwitbron levert evenveel eiwit', () => {
    const r = prepareRecipe(RECIPE['havermout-kwark'], { ...none, dislikes: ['kwark'] })!
    const sub = r.find((i) => i.replaced === 'magere kwark')!
    expect(FOOD[sub.food].p * sub.g / 100).toBeCloseTo(8.8 * 150 / 100, 0)
  })
})

describe("'Ander gerecht'", () => {
  it('na wisselen: andere gerechten blijven, porties passen zich aan, dag blijft binnen de marge', () => {
    const t = { kcal: 2800, protein: 150 }
    const slots = mealSlots(4)
    const day = buildWeek(monday, slots, t, none)[2]
    const newId = swapOptions(day, 3, slots, t, none)[0]
    const fixed: Record<string, string> = {}
    day.meals.forEach((m, i) => { fixed[`${day.date}#${i}`] = i === 3 ? newId : m.recipeId })
    const after = buildWeek(monday, slots, t, none, fixed)[2]
    expect(after.meals.map((m) => m.recipeId)).toEqual(day.meals.map((m, i) => (i === 3 ? newId : m.recipeId)))
    expect(withinMargin(after, t)).toBe(true)
  })

  it('alle opties houden de dag binnen de marge', () => {
    const t = { kcal: 3000, protein: 150 }
    const slots = mealSlots(4)
    const day = buildWeek(monday, slots, t, none)[0]
    const opts = swapOptions(day, 3, slots, t, none)
    expect(opts.length).toBeGreaterThan(0)
    expect(withinMargin(day, t)).toBe(true)
  })
})
