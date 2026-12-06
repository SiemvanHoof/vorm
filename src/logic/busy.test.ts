import { describe, expect, it } from 'vitest'
import { RECIPE } from '../data/recipes'
import { buildWeek, dayMacros, mealSlots, swapOptions, withinMargin, type DayContext } from './menu'
import { isBusyDay } from './profile'

const none = { allergies: [], diet: 'geen', dislikes: [] }
const t = { kcal: 2800, protein: 150 }
const busy: DayContext = { busy: true, breakfastMax: 5 }
// ma–vr school/werk, weekend vrij
const week = buildWeek('2027-01-04', mealSlots(4), t, none, {}, (i) => (i < 5 ? busy : { busy: false, breakfastMax: 5 }))

describe('school- en werkdagen', () => {
  it('isBusyDay: school of werk', () => {
    expect(isBusyDay({ schoolDays: [0, 1], workDays: [4] }, 4)).toBe(true)
    expect(isBusyDay({ schoolDays: [0, 1], workDays: [4] }, 6)).toBe(false)
    expect(isBusyDay({}, 0)).toBe(false)
  })
  it('ontbijt: max. 5 minuten of de avond ervoor klaar', () => {
    for (const d of week.slice(0, 5)) {
      const r = RECIPE[d.meals.find((m) => m.type === 'ontbijt')!.recipeId]
      expect(r.minutes <= 5 || r.prep, `${d.date} ${r.name}`).toBe(true)
    }
  })
  it('lunch en tussendoor: mee te nemen', () => {
    for (const d of week.slice(0, 5)) for (const m of d.meals.filter((x) => x.type === 'lunch' || x.type === 'tussendoor')) {
      expect(RECIPE[m.recipeId].togo, `${d.date} ${RECIPE[m.recipeId].name}`).toBe(true)
    }
  })
  it('ook op drukke dagen binnen ±5% kcal en ±10 g eiwit', () => {
    for (const d of week) expect(withinMargin(d, t), `${d.date} ${Math.round(dayMacros(d).kcal)}`).toBe(true)
  })
  it("'Ander gerecht' op een schooldag biedt alleen passende lunches", () => {
    const d = week[0]
    const idx = d.meals.findIndex((m) => m.type === 'lunch')
    for (const id of swapOptions(d, idx, mealSlots(4), t, none, busy)) expect(RECIPE[id].togo).toBe(true)
  })
  it('genoeg keus: minstens 10 snelle ontbijtjes en 20 meeneem-lunches', () => {
    const all = Object.values(RECIPE)
    expect(all.filter((r) => r.meal === 'ontbijt' && (r.minutes <= 5 || r.prep)).length).toBeGreaterThanOrEqual(10)
    expect(all.filter((r) => r.meal === 'lunch' && r.togo).length).toBeGreaterThanOrEqual(20)
  })
})
