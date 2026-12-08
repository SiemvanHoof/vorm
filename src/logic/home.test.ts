import { describe, expect, it } from 'vitest'
import { inDaysLabel, nextWorkout, weekDots, weekProgress, weekStart } from './home'
import type { DayPlan, TrainingPlan } from './plan'
import type { Weekday } from './profile'
import type { Workout } from './workout'

const DAY = 86_400_000
// Gym ma/wo/vr, voetbal di/za
const week: DayPlan[] = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
  day: d as Weekday, session: d === 0 ? 'Upper A' : d === 2 ? 'Lower A' : d === 4 ? 'Upper B' : null,
  sports: d === 1 || d === 5 ? ['voetbaltraining'] : [], goingOut: false, notes: [],
}))
const thursday = new Date(2027, 0, 7, 12) // donderdag
const mon = weekStart(thursday)
const w = (dayIdx: number, session: string): Workout => ({ session, startedAt: mon + dayIdx * DAY + 18 * 3600e3, finishedAt: mon + dayIdx * DAY + 19 * 3600e3, exercises: [] })

describe('weekbolletjes', () => {
  it('gedaan, gemist, sport, rust en gepland', () => {
    const dots = weekDots(week, [w(0, 'Upper A')], thursday)
    expect(dots.map((d) => d.status)).toEqual(['gedaan', 'sport', 'gemist', 'rust', 'gepland', 'sport', 'rust'])
    expect(dots[3].isToday).toBe(true)
  })
  it('een dag later trainen = verschoven, niet gemist', () => {
    const dots = weekDots(week, [w(0, 'Upper A'), w(3, 'Lower A')], thursday)
    expect(dots[2].status).toBe('verschoven')
    expect(dots[3].status).toBe('gedaan')
  })
  it('teller en % op schema', () => {
    expect(weekProgress(weekDots(week, [w(0, 'Upper A')], thursday))).toEqual({ planned: 3, done: 1, onSchedule: 50 })
    expect(weekProgress(weekDots(week, [w(0, 'Upper A'), w(3, 'Lower A')], thursday)).onSchedule).toBe(100)
  })
  it('maandagochtend zonder training: nog geen %', () => {
    expect(weekProgress(weekDots(week, [], new Date(2027, 0, 4, 8))).onSchedule).toBeNull()
  })
})

describe('volgende workout', () => {
  const plan = { sessions: ['Upper A', 'Lower A', 'Upper B'].map((name) => ({ name, exercises: [], estMinutes: 60 })), week } as TrainingPlan
  it('sessie na de laatste, op de eerstvolgende gymdag', () => {
    const n = nextWorkout(plan, [w(0, 'Upper A')], thursday)!
    expect(n.session.name).toBe('Lower A')
    expect(n.inDays).toBe(1) // vrijdag
    expect(inDaysLabel(n.inDays)).toBe('Morgen')
  })
  it('vandaag al getraind → volgende gymdag', () => {
    const fri = new Date(2027, 0, 8, 20)
    const n = nextWorkout(plan, [w(4, 'Lower A')], fri)!
    expect(n.session.name).toBe('Upper B')
    expect(n.inDays).toBe(3) // maandag
  })
  it('nog nooit getraind → eerste sessie', () => {
    expect(nextWorkout(plan, [], new Date(2027, 0, 4, 8))!.session.name).toBe('Upper A')
  })
})
