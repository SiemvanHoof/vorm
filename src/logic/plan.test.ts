import { describe, expect, it } from 'vitest'
import { EXERCISE_BY_ID, VOLUME_MUSCLES, availableFrom } from './exercises'
import type { SportType, Weekday } from './profile'
import { MAX_SETS_PER_MUSCLE_PER_SESSION, weeklySetTarget } from './training'
import { buildSessions, isLegSession, scheduleWeek, weeklyFrequency, weeklyVolume } from './plan'

const gym = availableFrom('gym', [])
const noSports: Record<SportType, Weekday[]> = { voetbaltraining: [], voetbalwedstrijd: [], tennis: [], hardlopen: [] }

describe('sessies', () => {
  for (const days of [2, 3, 4, 5, 6]) {
    it(`${days} dagen: elke spier ≥ 2× per week en ≤ 10 sets per sessie`, () => {
      const s = buildSessions({ daysPerWeek: days, experience: 'gemiddeld', focus: [], available: gym, injured: [] })
      expect(s).toHaveLength(days)
      const f = weeklyFrequency(s)
      for (const m of VOLUME_MUSCLES) expect(f[m] ?? 0).toBeGreaterThanOrEqual(2)
      for (const session of s) {
        const v = weeklyVolume([session])
        for (const m of VOLUME_MUSCLES) expect(v[m] ?? 0).toBeLessThanOrEqual(MAX_SETS_PER_MUSCLE_PER_SESSION)
      }
    })
  }

  it('haalt het weekdoel per spier (4 dagen, gemiddeld)', () => {
    const v = weeklyVolume(buildSessions({ daysPerWeek: 4, experience: 'gemiddeld', focus: [], available: gym, injured: [] }))
    for (const m of VOLUME_MUSCLES) expect(v[m] ?? 0).toBeGreaterThanOrEqual(weeklySetTarget('gemiddeld', false))
  })

  it('focus-spieren krijgen +4 sets', () => {
    const v = weeklyVolume(buildSessions({ daysPerWeek: 4, experience: 'beginner', focus: ['biceps'], available: gym, injured: [] }))
    expect(v.biceps ?? 0).toBeGreaterThanOrEqual(14)
  })

  it('buik 2–3× per week', () => {
    for (const days of [2, 3, 4, 5, 6]) {
      const s = buildSessions({ daysPerWeek: days, experience: 'beginner', focus: [], available: gym, injured: [] })
      const core = s.filter((x) => x.exercises.some((e) => EXERCISE_BY_ID[e.exerciseId].pattern === 'buik')).length
      expect(core).toBeGreaterThanOrEqual(Math.min(2, days))
      expect(core).toBeLessThanOrEqual(3)
    }
  })

  it('thuis met alleen dumbbells: alleen dumbbell- en lichaamsgewicht-oefeningen', () => {
    const s = buildSessions({ daysPerWeek: 3, experience: 'beginner', focus: [], available: availableFrom('thuis', ['Dumbbells']), injured: [] })
    for (const e of s.flatMap((x) => x.exercises)) {
      expect(['dumbbell', 'lichaamsgewicht']).toContain(EXERCISE_BY_ID[e.exerciseId].equipment)
    }
  })

  it('herhalingen en rust volgen het soort oefening', () => {
    const s = buildSessions({ daysPerWeek: 4, experience: 'beginner', focus: [], available: gym, injured: [] })
    for (const e of s.flatMap((x) => x.exercises)) {
      const kind = EXERCISE_BY_ID[e.exerciseId].kind
      expect(e.reps).toEqual(kind === 'samengesteld' ? { min: 6, max: 10 } : { min: 10, max: 20 })
      expect(e.restSec).toBe(kind === 'samengesteld' ? 150 : 105)
    }
  })
})

describe('focus', () => {
  const pattern = (id: string) => EXERCISE_BY_ID[id].pattern
  for (const days of [2, 3, 4, 5, 6]) {
    it(`${days} dagen: geen aparte billen-oefening als billen geen focus is`, () => {
      const s = buildSessions({ daysPerWeek: days, experience: 'beginner', focus: ['borst', 'biceps'], available: gym, injured: [] })
      expect(s.flatMap((x) => x.exercises).some((e) => pattern(e.exerciseId) === 'billen')).toBe(false)
    })
    it(`${days} dagen: onderarmen als focus → eigen oefeningen in ≥ 2 sessies en weekdoel gehaald`, () => {
      const s = buildSessions({ daysPerWeek: days, experience: 'beginner', focus: ['onderarmen'], available: gym, injured: [] })
      const withForearm = s.filter((x) => x.exercises.some((e) => pattern(e.exerciseId) === 'onderarm')).length
      expect(withForearm).toBeGreaterThanOrEqual(Math.min(2, days))
      expect(weeklyVolume(s).onderarmen ?? 0).toBeGreaterThanOrEqual(weeklySetTarget('beginner', true))
    })
    it(`${days} dagen: billen als focus → eigen billen-oefeningen`, () => {
      const s = buildSessions({ daysPerWeek: days, experience: 'beginner', focus: ['billen'], available: gym, injured: [] })
      expect(s.flatMap((x) => x.exercises).some((e) => pattern(e.exerciseId) === 'billen')).toBe(true)
    })
  }
})

describe('weekschema', () => {
  // Voetbal di + do, wedstrijd za, uitgaan za
  const sports = { ...noSports, voetbaltraining: [1, 3] as Weekday[], voetbalwedstrijd: [5] as Weekday[] }
  const week = scheduleWeek({ sessions: ['Upper A', 'Lower A', 'Upper B', 'Lower B'], sports, outDays: [5] })

  it('plant alle sessies', () => {
    expect(week.filter((d) => d.session).length).toBe(4)
  })
  it('geen zware benen op de dag vóór een wedstrijd', () => {
    expect(isLegSession(week[4].session ?? '')).toBe(false)
  })
  it('geen gym op de uitgaansdag', () => {
    expect(week[5].session).toBeNull()
  })
  it('gym zo veel mogelijk niet op voetbaldagen', () => {
    // 4 sessies, 3 voetbaldagen (di, do, za) → er zijn precies 4 vrije dagen
    expect(week[1].session).toBeNull()
    expect(week[3].session).toBeNull()
  })
  it('markeert de uitgaansdag', () => {
    expect(week[5].goingOut).toBe(true)
  })
})
