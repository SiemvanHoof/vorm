import { describe, expect, it } from 'vitest'
import { FOOD } from './foods'
import { RECIPE, RECIPES, SPICES_BY_RECIPE } from './recipes'
import { prepareRecipe } from '../logic/menu'
import { amountLabel } from '../logic/shopping'

const none = { allergies: [], diet: 'geen', dislikes: [] }

describe('kruiden', () => {
  it('vaste kruidenlijst verwijst naar bestaande recepten en producten', () => {
    for (const [id, list] of Object.entries(SPICES_BY_RECIPE)) {
      expect(RECIPE[id], id).toBeDefined()
      for (const [food] of list) expect(FOOD[food], food).toBeDefined()
    }
  })
  it('kruid uit de bereiding staat in de ingrediënten', () => {
    for (const r of RECIPES.filter((x) => /paprikapoeder/i.test(x.steps.join(' ')))) {
      expect(r.ingredients.some((i) => i.food === 'paprikapoeder'), r.id).toBe(true)
    }
  })
  it('basilicum in de tomatensoep', () => {
    expect(RECIPE['tomatensoep'].ingredients.some((i) => i.food === 'basilicum')).toBe(true)
  })
  it("koriander niet lusten → ander vers kruid", () => {
    const r = prepareRecipe(RECIPE['chili'], { ...none, dislikes: ['koriander'] })!
    const sub = r.find((i) => i.replaced === 'verse koriander')
    expect(sub && FOOD[sub.food].group).toBe('vers-kruid')
  })
  it('allergie selderij → bouillon verdwijnt, gerecht blijft', () => {
    const r = prepareRecipe(RECIPE['linzensoep'], { ...none, allergies: ['Selderij'] })!
    expect(r).not.toBeNull()
    expect(r.some((i) => i.food === 'bouillon')).toBe(false)
  })
  it('boodschappenlijst: gedroogd = check voorraad, vers per bosje', () => {
    expect(amountLabel('komijn', 7.5)).toBe('check voorraad')
    expect(amountLabel('peterselie', 30)).toBe('2 bosjes')
  })
})
