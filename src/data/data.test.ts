import { describe, expect, it } from 'vitest'
import { FOOD, FOODS } from './foods'
import { RECIPES } from './recipes'
import { macrosOf } from '../logic/menu'

describe('productlijst', () => {
  it('unieke id\'s en kloppende kcal (4·E + 4·K + 9·V binnen 20%, vezels tellen ook mee)', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length)
    for (const f of FOODS) {
      const calc = f.p * 4 + f.c * 4 + f.f * 9
      if (f.kcal > 60 && !['kruid', 'vers-kruid', 'smaak'].includes(f.group)) expect(Math.abs(calc - f.kcal) / f.kcal, f.id).toBeLessThan(0.2)
    }
  })
})

describe('recepten', () => {
  it('minstens 120 recepten, unieke id\'s', () => {
    expect(RECIPES.length).toBeGreaterThanOrEqual(120)
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length)
  })
  for (const r of RECIPES) {
    it(`${r.name}: bestaande producten, een eiwitbron, stappen en een redelijke portie`, () => {
      for (const i of r.ingredients) expect(FOOD[i.food], `${r.id}: ${i.food}`).toBeDefined()
      expect(r.ingredients.some((i) => i.role === 'p')).toBe(true)
      expect(r.steps.length).toBeGreaterThan(0)
      const m = macrosOf(r.ingredients.map((i) => ({ ...i })))
      const [lo, hi] = r.meal === 'tussendoor' ? [80, 600] : [250, 1100]
      expect(m.kcal, `${r.id} kcal`).toBeGreaterThan(lo)
      expect(m.kcal, `${r.id} kcal`).toBeLessThan(hi)
    })
  }
})
