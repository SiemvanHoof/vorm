import { describe, expect, it } from 'vitest'
import { SPLITS, countSets, deloadSets, epley1RM, nextSessionAdvice, shouldDeload, volume, weeklySetTarget, weightIncrement } from './training'

describe('indeling', () => {
  it('volgt het aantal dagen', () => {
    expect(SPLITS[2]).toEqual(['Full body A', 'Full body B'])
    expect(SPLITS[4]).toHaveLength(4)
    expect(SPLITS[6][0]).toBe('Push A')
  })
})

describe('volume', () => {
  it('sets per spier per week: 10 / 14 / 18, focus +4', () => {
    expect(weeklySetTarget('beginner', false)).toBe(10)
    expect(weeklySetTarget('gemiddeld', false)).toBe(14)
    expect(weeklySetTarget('gevorderd', true)).toBe(22)
  })
  it('telt fractioneel: direct 1, meehelpend 0,5', () => {
    const r = countSets([
      { primary: ['borst'], secondary: ['triceps', 'schouders'], sets: 3 },
      { primary: ['triceps'], secondary: [], sets: 2 },
    ])
    expect(r).toEqual({ borst: 3, triceps: 3.5, schouders: 1.5 })
  })
  it('volume = kg × reps', () => {
    expect(volume([{ kg: 60, reps: 10 }, { kg: 60, reps: 8 }])).toBe(1080)
  })
})

describe('dubbele progressie', () => {
  it('stapgrootte: halter 2,5, dumbbell 2, isolatie 1', () => {
    expect(weightIncrement('samengesteld', 'halterstang')).toBe(2.5)
    expect(weightIncrement('isolatie', 'dumbbell')).toBe(2)
    expect(weightIncrement('isolatie', 'kabel')).toBe(1)
  })
  it('alle sets bovenkant bij doel-RPE → +2,5 kg en terug naar 6', () => {
    const a = nextSessionAdvice([[{ kg: 72.5, reps: 10, rpe: 9 }, { kg: 72.5, reps: 10, rpe: 9 }]], 'samengesteld', 'halterstang')
    expect(a).toMatchObject({ kg: 75, repsTarget: 6, reason: 'omhoog' })
  })
  it('bovenkant maar RPE te hoog → nog niet omhoog', () => {
    const a = nextSessionAdvice([[{ kg: 72.5, reps: 10, rpe: 10 }]], 'samengesteld', 'halterstang')
    expect(a.reason).toBe('zelfde')
  })
  it('nog niet overal de bovenkant → zelfde gewicht, +1 herhaling', () => {
    const a = nextSessionAdvice([[{ kg: 72.5, reps: 8, rpe: 8 }, { kg: 72.5, reps: 7, rpe: 9 }]], 'samengesteld', 'halterstang')
    expect(a).toMatchObject({ kg: 72.5, repsTarget: 8, reason: 'zelfde' })
  })
  it('twee sessies op rij minder herhalingen → een stap lichter', () => {
    const s = (r: number) => [{ kg: 20, reps: r, rpe: 9 }, { kg: 20, reps: r, rpe: 9 }]
    const a = nextSessionAdvice([s(14), s(12), s(11)], 'isolatie', 'dumbbell')
    expect(a).toMatchObject({ kg: 18, reason: 'omlaag' })
  })
})

describe('deload', () => {
  it('na 6 weken', () => {
    expect(shouldDeload(6, [])).toBe(true)
    expect(shouldDeload(5, [])).toBe(false)
  })
  it('na 2 sessies op rij met dalende prestaties', () => {
    expect(shouldDeload(2, [100, 95, 90])).toBe(true)
    expect(shouldDeload(2, [100, 95, 97])).toBe(false)
  })
  it('50% van de sets', () => {
    expect(deloadSets(4)).toBe(2)
    expect(deloadSets(1)).toBe(1)
  })
})

describe('Epley 1RM', () => {
  it('kg × (1 + reps/30)', () => {
    expect(epley1RM(100, 5)).toBeCloseTo(116.667, 2)
    expect(epley1RM(100, 1)).toBe(100)
  })
})
