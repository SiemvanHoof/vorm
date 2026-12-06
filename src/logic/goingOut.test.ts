import { describe, expect, it } from 'vitest'
import { FOOD } from '../data/foods'
import { applyCut, cutBadge, cutsPerDay, isHighDrinking, profileDrinks } from './goingOut'
import { buildWeek, dayMacros, mealSlots } from './menu'
import { emptyProfile } from './profile'
import { amountLabel, shareText, shoppingList } from './shopping'

const fl = { allergies: [], diet: 'geen', dislikes: [] }
const t = { kcal: 2800, protein: 150 }
const week = buildWeek('2027-01-04', mealSlots(4), t, fl)

describe('drankjes uit de vragenlijst', () => {
  it('verdeelt eerlijk over de soorten', () => {
    expect(profileDrinks({ ...emptyProfile(), outDrinks: 5, outDrinkTypes: ['Bier', 'Shotjes'] })).toEqual({ bier: 3, shot: 2 })
  })
})

describe('bijsturen na het uitgaan', () => {
  it('overschot vooral van de volgende dag, max. 300 per dag', () => {
    const cuts = cutsPerDay({ '2027-01-09': { expected: { bier: 6 } } }, 2800, 2000)
    expect(cuts).toEqual({ '2027-01-10': 300, '2027-01-11': 300 })
  })
  it('echte drankjes gaan voor de verwachte', () => {
    const cuts = cutsPerDay({ '2027-01-09': { expected: { bier: 6 }, actual: { bier: 2 } } }, 2800, 2000)
    expect(cuts).toEqual({ '2027-01-10': 200 })
  })
  it('alleen porties kleiner: zelfde gerechten, geen nieuwe ingrediënten', () => {
    const day = week[6]
    const cut = applyCut(day, 300, t.protein)
    expect(cut.meals.map((m) => m.recipeId)).toEqual(day.meals.map((m) => m.recipeId))
    expect(cut.meals.flatMap((m) => m.ingredients.map((i) => i.food))).toEqual(day.meals.flatMap((m) => m.ingredients.map((i) => i.food)))
    cut.meals.flatMap((m) => m.ingredients).forEach((i, k) => expect(i.g).toBeLessThanOrEqual(day.meals.flatMap((m) => m.ingredients)[k].g))
  })
  it('haalt ongeveer de gevraagde kcal eraf', () => {
    const before = dayMacros(week[6]).kcal
    const after = dayMacros(applyCut(week[6], 300, t.protein)).kcal
    expect(before - after).toBeGreaterThan(220)
    expect(before - after).toBeLessThan(380)
  })
  it('eiwit blijft op doel (±10 g)', () => {
    for (const d of week) {
      expect(Math.abs(dayMacros(applyCut(d, 300, t.protein)).p - t.protein)).toBeLessThanOrEqual(10)
    }
  })
  it('alleen koolhydraat- en vetbronnen worden kleiner', () => {
    const cut = applyCut(week[2], 300, t.protein)
    for (const i of cut.meals.flatMap((m) => m.ingredients)) if (i.cut) expect(['c', 'f', 'x']).toContain(i.role)
  })
  it('badge-tekst', () => {
    expect(cutBadge({ food: 'rijst', g: 75, role: 'c', cut: 25 })).toBe('−25 g zilvervliesrijst')
    expect(cutBadge({ food: 'brood', g: 70, role: 'c', cut: 35 })).toBe('−1 snee')
  })
  it('meer dan 10 drankjes → eenmalige info', () => {
    expect(isHighDrinking({ bier: 8, shot: 3 })).toBe(true)
    expect(isHighDrinking({ bier: 10 })).toBe(false)
  })
})

describe('boodschappenlijst', () => {
  const list = shoppingList(week)
  it('gegroepeerd per afdeling, groente eerst', () => {
    expect(list[0].afdeling).toBe('Groente & fruit')
  })
  it('telt alles van de week op', () => {
    const total = week.flatMap((d) => d.meals.flatMap((m) => m.ingredients)).filter((i) => i.food === 'olie').reduce((a, i) => a + i.g, 0)
    const item = list.flatMap((g) => g.items).find((i) => i.food === 'olie')
    if (total > 0) expect(item?.g).toBeCloseTo(total)
  })
  it('handige hoeveelheden', () => {
    expect(amountLabel('brood', 245)).toBe('7 sneetjes')
    expect(amountLabel('melk', 1100)).toBe('1,25 liter')
    expect(amountLabel('rijst', 525)).toBe('550 g')
    expect(amountLabel('aardappelen', 1600)).toBe('1,6 kg')
  })
  it('deeltekst bevat Jumbo-producten', () => {
    expect(shareText(list, 'Boodschappen')).toMatch(/Jumbo/)
    expect(FOOD.rijst.jumbo).toMatch(/^Jumbo/)
  })
})
