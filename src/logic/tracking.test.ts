import { describe, expect, it } from 'vitest'
import { drinksKcal, rebalance, totalDrinks } from './alcohol'
import { observedTdee, rollingAverage, weeklyAdjustment } from './tracking'

describe('7-daags gemiddelde', () => {
  it('neemt alleen de laatste 7 dagen mee', () => {
    const r = rollingAverage([
      { date: '2027-01-01', kg: 80 },
      { date: '2027-01-02', kg: 78 },
      { date: '2027-01-08', kg: 76 },
    ])
    expect(r[1].avg).toBe(79)
    expect(r[2].avg).toBe(77) // 01-01 valt buiten het venster
  })
})

describe('adaptieve TDEE', () => {
  it('inname − Δgewicht × 7700 / 7', () => {
    expect(observedTdee(2600, 0.5)).toBeCloseTo(2050)
    expect(observedTdee(2000, -0.5)).toBeCloseTo(2550)
  })
  const base = { rmr: 1800, weeklyChangeKg: 0.6, plannedChangeKg: { min: 0.19, max: 0.37 } }
  it('pas vanaf week 3', () => {
    expect(weeklyAdjustment({ ...base, week: 2, currentTarget: 2800, idealTarget: 2400 }).change).toBe(0)
  })
  it('maximaal ±150 kcal per week, met uitleg', () => {
    const a = weeklyAdjustment({ ...base, week: 3, currentTarget: 2800, idealTarget: 2400 })
    expect(a.newTarget).toBe(2650)
    expect(a.uitleg).toMatch(/150 kcal omlaag/)
  })
  it('nooit onder RMR', () => {
    expect(weeklyAdjustment({ ...base, week: 4, currentTarget: 1850, idealTarget: 1500 }).newTarget).toBe(1800)
  })
})

describe('uitgaan', () => {
  it('kcal van drankjes', () => {
    expect(drinksKcal({ bier: 6 })).toBe(600)
    expect(drinksKcal({ bier: 2, wijn: 1, mix: 2, shot: 1 })).toBe(200 + 85 + 350 + 70)
    expect(totalDrinks({ bier: 6, shot: 2 })).toBe(8)
  })
  it('vooral de volgende dag, max. 300 kcal per dag', () => {
    expect(rebalance(600, 19600, [2800, 2800, 2800], 2000).perDay).toEqual([300, 300, 0])
  })
  it('max. 15% van het weekbudget', () => {
    const r = rebalance(5000, 14000, [2000, 2000, 2000], 1500) // 15% = 2100, maar 3 × 300 = 900
    expect(r.compensated).toBe(900)
    expect(r.notCompensated).toBe(4100)
    expect(rebalance(1000, 4000, [2800, 2800, 2800], 2000).compensated).toBe(600) // 15% van 4000
  })
  it('nooit onder RMR', () => {
    expect(rebalance(600, 19600, [2100, 2800], 2000).perDay).toEqual([100, 300])
  })
})
