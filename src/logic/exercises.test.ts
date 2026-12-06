import { describe, expect, it } from 'vitest'
import { EXERCISES, EXERCISE_BY_ID, alternatives, availableFrom, candidates, injuredJoints } from './exercises'

describe('oefeningendatabase', () => {
  it('heeft minstens 80 oefeningen met uitleg en spieren', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(80)
    for (const e of EXERCISES) {
      expect(e.uitleg.length).toBeGreaterThan(20)
      expect(e.primary.length).toBeGreaterThan(0)
    }
  })
  it('heeft unieke id\'s', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
  })
})

describe('beschikbaarheid', () => {
  it('thuis met alleen dumbbells: geen machines of kabels', () => {
    const a = availableFrom('thuis', ['Dumbbells'])
    const c = candidates('borst_druk', a)
    expect(c.every((e) => e.equipment === 'dumbbell' || e.equipment === 'lichaamsgewicht')).toBe(true)
    expect(c.map((e) => e.id)).not.toContain('db-bankdrukken') // geen bank
  })
  it('blessure: oefeningen die het gewricht belasten gaan naar achteren', () => {
    const a = availableFrom('gym', [])
    const c = candidates('borst_druk', a, injuredJoints(['Schouder']))
    expect(c.some((e) => e.stress.includes('schouder'))).toBe(false)
  })
})

describe('alternatieven', () => {
  it('eerst zelfde spier en zelfde materiaal', () => {
    const alt = alternatives(EXERCISE_BY_ID['db-zijwaarts'], availableFrom('gym', []))
    expect(alt[0].primary[0]).toBe('schouders')
    expect(alt[0].equipment).toBe('dumbbell')
  })
})
