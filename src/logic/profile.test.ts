import { describe, expect, it } from 'vitest'
import { bmi, defaultTargetDate, deficitAllowed, inRange, parseDecimal } from './profile'

describe('bmi', () => {
  it('rekent kg / m²', () => {
    expect(bmi(75, 180)).toBeCloseTo(23.15, 2)
  })
  it('signaleert ondergewicht onder 18,5', () => {
    expect(bmi(55, 180)).toBeLessThan(18.5)
  })
})

describe('deficitAllowed', () => {
  it('geen tekort-plan onder 18', () => {
    expect(deficitAllowed(17)).toBe(false)
    expect(deficitAllowed(18)).toBe(true)
    expect(deficitAllowed(null)).toBe(false)
  })
})

describe('parseDecimal', () => {
  it('accepteert komma en punt', () => {
    expect(parseDecimal('72,5')).toBe(72.5)
    expect(parseDecimal('72.5')).toBe(72.5)
  })
  it('geeft null bij lege of foute invoer', () => {
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('abc')).toBeNull()
  })
})

describe('inRange', () => {
  it('controleert grenzen', () => {
    expect(inRange(19, 14, 80)).toBe(true)
    expect(inRange(10, 14, 80)).toBe(false)
    expect(inRange(null, 14, 80)).toBe(false)
  })
})

describe('defaultTargetDate', () => {
  it('kiest 1 juni van de volgende zomer', () => {
    expect(defaultTargetDate(new Date('2026-12-06'))).toBe('2027-06-01')
    expect(defaultTargetDate(new Date('2027-03-01'))).toBe('2027-06-01')
    expect(defaultTargetDate(new Date('2027-07-01'))).toBe('2028-06-01')
  })
})
