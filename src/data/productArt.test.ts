import { describe, expect, it } from 'vitest'
import { FOODS } from './foods'
import { ART } from './productArt'

describe('productafbeeldingen', () => {
  it('elk product heeft een eigen illustratie', () => {
    const missing = FOODS.filter((f) => !ART[f.id]).map((f) => f.id)
    expect(missing).toEqual([])
  })
  it('geen illustraties voor producten die niet bestaan', () => {
    const ids = new Set(FOODS.map((f) => f.id))
    expect(Object.keys(ART).filter((k) => !ids.has(k))).toEqual([])
  })
})
