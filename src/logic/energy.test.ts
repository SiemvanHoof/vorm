import { describe, expect, it } from 'vitest'
import { calorieTarget, cutDeficit, dayActivity, macros, planFromProfile, rmrKcal, weeklyActivityFactor } from './energy'
import { emptyProfile, type SportType, type Weekday } from './profile'

const noSports: Record<SportType, Weekday[]> = { voetbaltraining: [], voetbalwedstrijd: [], tennis: [], hardlopen: [] }

describe('RMR (Ten Haaf)', () => {
  it('man, 19 jaar, 74,5 kg, 182 cm ≈ 2025 kcal', () => {
    // 49,940×74,5 + 2459,053×1,82 − 34,014×19 + 799,257 + 122,502 = 8471,50 kJ → / 4,184
    expect(rmrKcal(74.5, 182, 19, 'man')).toBeCloseTo(8471.499 / 4.184, 2)
  })
  it('vrouw, 25 jaar, 60 kg, 165 cm ≈ 1512 kcal (geen 799,257)', () => {
    expect(rmrKcal(60, 165, 25, 'vrouw')).toBeCloseTo(6325.989 / 4.184, 2)
  })
})

describe('activiteit', () => {
  const sports = { ...noSports, voetbaltraining: [1, 3] as Weekday[], voetbalwedstrijd: [5] as Weekday[] }
  it('voetbaldag = zeer actief, gymdag = actief, rest = licht', () => {
    expect(dayActivity(1, [0], sports)).toBe('zeer_actief')
    expect(dayActivity(0, [0], sports)).toBe('actief')
    expect(dayActivity(6, [0], sports)).toBe('licht')
  })
  it('weekgemiddelde telt voetbaldagen mee', () => {
    // ma/wo/vr gym (1,7), di/do/za voetbal (1,9), zo rust (1,5)
    expect(weeklyActivityFactor([0, 2, 4], sports)).toBeCloseTo(12.3 / 7, 6)
  })
})

describe('kcal-doel', () => {
  const base = { tdee: 2500, rmr: 1800, weightKg: 75, age: 19 } as const
  it('bulk: ×1,10, beginner ×1,15', () => {
    expect(calorieTarget({ ...base, goal: 'spiermassa', experience: 'gemiddeld' }).kcal).toBeCloseTo(2750)
    expect(calorieTarget({ ...base, goal: 'spiermassa', experience: 'beginner' }).kcal).toBeCloseTo(2875)
  })
  it('bulk: streeftempo +0,25–0,5% per week', () => {
    const t = calorieTarget({ ...base, goal: 'spiermassa', experience: 'gemiddeld' })
    expect(t.weeklyChangeKg.min).toBeCloseTo(0.1875)
    expect(t.weeklyChangeKg.max).toBeCloseTo(0.375)
  })
  it('cut: tekort = 0,75% × gewicht × 7700 / 7', () => {
    expect(cutDeficit(75)).toBeCloseTo(618.75)
    expect(calorieTarget({ ...base, goal: 'vetverlies', experience: 'gemiddeld' }).kcal).toBeCloseTo(2500 - 618.75)
  })
  it('cut: nooit sneller dan 1% per week', () => {
    expect(cutDeficit(75, 0.02)).toBeCloseTo(825)
  })
  it('recomp: TDEE −5 tot −10% (standaard 7,5%)', () => {
    expect(calorieTarget({ ...base, goal: 'recomp', experience: 'gemiddeld' }).kcal).toBeCloseTo(2312.5)
    expect(calorieTarget({ ...base, goal: 'recomp', experience: 'gemiddeld', recompDeficit: 0.2 }).kcal).toBeCloseTo(2250)
  })
  it('nooit onder RMR', () => {
    const t = calorieTarget({ tdee: 1600, rmr: 1500, weightKg: 75, age: 19, goal: 'vetverlies', experience: 'gemiddeld' })
    expect(t.kcal).toBe(1500)
    expect(t.flooredAtRmr).toBe(true)
  })
  it('onder 18 jaar geen tekort-plan', () => {
    const t = calorieTarget({ ...base, age: 17, goal: 'vetverlies', experience: 'gemiddeld' })
    expect(t.minorAdjusted).toBe(true)
    expect(t.kcal).toBeGreaterThan(2500)
  })
})

describe("macro's", () => {
  it('bulk: eiwit 1,8 g/kg, vet 25%, rest koolhydraten', () => {
    const m = macros(2800, 75, false, 3)
    expect(m.proteinG).toBeCloseTo(135)
    expect(m.fatG).toBeCloseTo(700 / 9)
    expect(m.carbsG).toBeCloseTo(390)
  })
  it('tekort: eiwit 2,2 g/kg', () => {
    const m = macros(2000, 80, true, 4)
    expect(m.proteinG).toBeCloseTo(176)
    expect(m.carbsG).toBeCloseTo((2000 - 704 - 500) / 4)
  })
  it('vet minimaal 0,6 g/kg', () => {
    expect(macros(1500, 100, true, 4).fatG).toBeCloseTo(60)
  })
  it('eiwit over minstens 4 momenten', () => {
    const m = macros(2800, 75, false, 3)
    expect(m.proteinMoments).toBe(4)
    expect(m.proteinPerMomentG).toBeCloseTo(33.75)
    expect(macros(2800, 75, false, 5).proteinMoments).toBe(5)
  })
  it('kcal kloppen: 4·E + 9·V + 4·K = doel', () => {
    const m = macros(2600, 70, false, 4)
    expect(m.proteinG * 4 + m.fatG * 9 + m.carbsG * 4).toBeCloseTo(2600)
  })
})

describe('wekelijkse aanpassing in het plan', () => {
  const p = { ...emptyProfile(), age: 19, sex: 'man' as const, heightCm: 182, weightKg: 75, goal: 'vetverlies' as const, experience: 'beginner' as const }
  it('telt op bij het doel en verandert de macro\'s mee', () => {
    const a = planFromProfile(p)!; const b = planFromProfile({ ...p, kcalAdjust: -150 })!
    expect(b.target.kcal).toBeCloseTo(a.target.kcal - 150)
    expect(b.macros.carbsG).toBeLessThan(a.macros.carbsG)
  })
  it('nooit onder je RMR', () => {
    const b = planFromProfile({ ...p, kcalAdjust: -5000 })!
    expect(b.target.kcal).toBe(b.rmr)
  })
})
