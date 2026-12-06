/** Trainingsplan: sessies, oefeningen, sets per oefening en het weekschema. */
import {
  EXERCISE_BY_ID, VOLUME_MUSCLES, availableFrom, candidates, injuredJoints,
  type Available, type Exercise, type Joint, type Muscle, type Pattern,
} from './exercises'
import type { Experience, Profile, SportType, Weekday } from './profile'
import {
  MAX_SETS_PER_MUSCLE_PER_SESSION, REP_RANGE, REST, RPE_RANGE, SPLITS, weeklySetTarget,
} from './training'

// ---------- Sessie-sjablonen ----------
type Slot = { pattern: Pattern; variant?: number }
const T = (...p: (Pattern | [Pattern, number])[]): Slot[] => p.map((x) => (Array.isArray(x) ? { pattern: x[0], variant: x[1] } : { pattern: x }))

const TEMPLATES: Record<string, Slot[]> = {
  'Full body A': T('squat', 'borst_druk', 'rug_roeien', 'schouder_zij', 'ham_iso', 'biceps', 'triceps', 'kuiten', 'buik'),
  'Full body B': T('hinge', 'rug_verticaal', ['borst_druk', 1], 'schouder_druk', 'quads_iso', ['triceps', 1], ['biceps', 1], ['kuiten', 1]),
  'Full body C': T(['squat', 1], ['borst_druk', 2], ['rug_roeien', 1], 'schouder_achter', ['biceps', 2], ['triceps', 2], ['kuiten', 2], 'buik'),
  'Upper A': T('borst_druk', 'rug_roeien', 'schouder_druk', 'rug_verticaal', 'schouder_zij', 'biceps', 'triceps'),
  'Lower A': T('squat', 'hinge', 'quads_iso', 'ham_iso', 'kuiten', 'buik'),
  'Upper B': T('rug_verticaal', ['borst_druk', 1], ['rug_roeien', 1], 'borst_iso', ['schouder_zij', 1], 'schouder_achter', ['triceps', 1], ['biceps', 1]),
  'Lower B': T(['hinge', 1], ['squat', 1], ['quads_iso', 1], ['ham_iso', 1], 'kuiten', 'buik'),
  Upper: T('borst_druk', 'rug_roeien', 'schouder_druk', 'rug_verticaal', 'schouder_zij', 'biceps', 'triceps'),
  Lower: T('squat', 'hinge', 'quads_iso', 'ham_iso', 'kuiten', 'buik'),
  Push: T(['borst_druk', 1], ['schouder_druk', 1], 'borst_iso', ['schouder_zij', 1], ['triceps', 1]),
  Pull: T(['rug_verticaal', 1], ['rug_roeien', 1], 'schouder_achter', ['biceps', 1], 'buik'),
  Legs: T(['squat', 1], ['hinge', 1], ['quads_iso', 1], ['ham_iso', 1], 'kuiten'),
  'Push A': T('borst_druk', 'schouder_druk', 'borst_iso', 'schouder_zij', 'triceps'),
  'Pull A': T('rug_verticaal', 'rug_roeien', 'schouder_achter', 'biceps', 'buik'),
  'Legs A': T('squat', 'hinge', 'quads_iso', 'ham_iso', 'kuiten'),
  'Push B': T(['borst_druk', 1], ['schouder_druk', 1], ['borst_iso', 1], ['schouder_zij', 1], ['triceps', 1]),
  'Pull B': T(['rug_roeien', 1], ['rug_verticaal', 1], ['schouder_achter', 1], ['biceps', 1], 'buik'),
  'Legs B': T(['hinge', 1], ['squat', 1], ['quads_iso', 1], ['ham_iso', 1], 'kuiten', 'buik'),
}

export const isLegSession = (name: string) => /Lower|Legs/.test(name)
export const isFullBody = (name: string) => name.startsWith('Full body')

// ---------- Plan-types ----------
export interface PlannedExercise {
  exerciseId: string
  sets: number
  reps: { min: number; max: number }
  rpe: { min: number; max: number }
  restSec: number
  warmupSets: number
}
export interface Session { name: string; exercises: PlannedExercise[]; estMinutes: number }

/** Spieren uit de vragenlijst → spier-id's. */
export function focusMuscles(focus: string[]): Muscle[] {
  const map: Record<string, Muscle[]> = {
    Borst: ['borst'], Rug: ['rug'], Schouders: ['schouders'], Biceps: ['biceps'], Triceps: ['triceps'], Onderarmen: ['onderarmen'],
    Buik: ['buik'], Benen: ['quads', 'hamstrings'], Billen: ['billen'], Kuiten: ['kuiten'],
  }
  return focus.flatMap((f) => map[f] ?? [])
}

export const START_SETS = 2
export const MAX_SETS_PER_EXERCISE = 5
export const CORE_SETS = 3

/** Rust: midden van het bereik (samengesteld 2–3 min → 150 s, isolatie 90 s–2 min → 105 s). */
const restFor = (e: Exercise) => Math.round((REST[e.kind].min + REST[e.kind].max) / 2)

function pick(pattern: Pattern, variant: number, a: Available, injured: Joint[], used: Set<string>): Exercise | null {
  const c = candidates(pattern, a, injured)
  if (!c.length) return null
  for (let k = 0; k < c.length; k++) {
    const e = c[(variant + k) % c.length]
    if (!used.has(e.id)) return e
  }
  return c[variant % c.length]
}

/** Geschatte duur: 5 min inlopen, per set ~40 s werk + rust, warming-upsets ~1 min. */
export function estimateMinutes(ex: PlannedExercise[]): number {
  const sec = 300 + ex.reduce((s, e) => s + e.sets * (40 + e.restSec) + e.warmupSets * 60, 0)
  return Math.round(sec / 60)
}

export interface BuildInput {
  daysPerWeek: number
  experience: Experience
  focus: Muscle[]
  available: Available
  injured: Joint[]
}

/** Bouwt alle sessies en verdeelt de sets volgens het weekdoel per spier. */
export function buildSessions(input: BuildInput): Session[] {
  const names = SPLITS[input.daysPerWeek] ?? SPLITS[3]
  const usedWeek = new Set<string>()
  const wantForearms = input.focus.includes('onderarmen')
  const wantGlutes = input.focus.includes('billen')

  // 1. Oefeningen kiezen
  const raw = names.map((name) => {
    const used = new Set<string>()
    const slots = [...TEMPLATES[name]]
    // Extra plekken alleen voor gekozen focus-spieren
    if (wantForearms && /Pull|Upper|Full body/.test(name)) slots.push({ pattern: 'onderarm' })
    if (wantGlutes && /Lower|Legs|Full body/.test(name)) slots.push({ pattern: 'billen' })
    const ex = slots.map((s) => {
      const e = pick(s.pattern, s.variant ?? 0, input.available, input.injured, new Set([...used, ...(s.pattern === 'buik' ? [] : usedWeek)]))
      if (e) { used.add(e.id); usedWeek.add(e.id) }
      return e
    }).filter((e): e is Exercise => !!e)
    return { name, ex }
  })

  // 2. Buik 2–3× per week (3× bij focus)
  const coreWanted = input.focus.includes('buik') ? 3 : Math.min(3, Math.max(2, Math.ceil(names.length / 2)))
  let coreCount = raw.filter((s) => s.ex.some((e) => e.pattern === 'buik')).length
  for (const s of raw) {
    if (coreCount > coreWanted && s.ex.some((e) => e.pattern === 'buik')) { s.ex = s.ex.filter((e) => e.pattern !== 'buik'); coreCount-- }
  }
  for (const s of raw) {
    if (coreCount >= coreWanted) break
    if (!s.ex.some((e) => e.pattern === 'buik')) {
      const e = pick('buik', coreCount, input.available, input.injured, new Set())
      if (e) { s.ex.push(e); coreCount++ }
    }
  }

  // 3. Sets verdelen
  const sets = raw.map((s) => s.ex.map((e) => (e.pattern === 'buik' ? CORE_SETS : START_SETS)))
  const targets: Partial<Record<Muscle, number>> = {}
  const muscles: Muscle[] = [...VOLUME_MUSCLES, ...(wantForearms ? ['onderarmen' as Muscle] : [])]
  for (const m of muscles) targets[m] = weeklySetTarget(input.experience, input.focus.includes(m))

  const weekCount = () => {
    const out: Partial<Record<Muscle, number>> = {}
    raw.forEach((s, si) => s.ex.forEach((e, ei) => {
      for (const m of e.primary) out[m] = (out[m] ?? 0) + sets[si][ei]
      for (const m of e.secondary) out[m] = (out[m] ?? 0) + sets[si][ei] * 0.5
    }))
    return out
  }
  const sessionCount = (si: number, m: Muscle) => raw[si].ex.reduce((acc, e, ei) =>
    acc + (e.primary.includes(m) ? sets[si][ei] : 0) + (e.secondary.includes(m) ? sets[si][ei] * 0.5 : 0), 0)

  const extraAdded: Partial<Record<Muscle, number>> = {}
  const addExtraExercise = (m: Muscle): boolean => {
    if ((extraAdded[m] ?? 0) >= raw.length) return false
    // Sessie waarin de spier al primair zit en nog ruimte heeft, met de minste sets voor die spier
    const options = raw.map((s, si) => ({ si, s, cnt: sessionCount(si, m) }))
      .filter(({ s, cnt }) => s.ex.some((e) => e.primary.includes(m)) && cnt + START_SETS <= MAX_SETS_PER_MUSCLE_PER_SESSION)
      .sort((a, b) => a.cnt - b.cnt)
    for (const { si, s } of options) {
      const base = s.ex.find((e) => e.primary.includes(m))!
      const used = new Set(raw.flatMap((r) => r.ex.map((e) => e.id)))
      const e = pick(base.pattern, 1, input.available, input.injured, used)
      if (!e || used.has(e.id)) continue
      s.ex.push(e); sets[si].push(START_SETS)
      extraAdded[m] = (extraAdded[m] ?? 0) + 1
      return true
    }
    return false
  }
  const stuck = new Set<Muscle>()
  for (let guard = 0; guard < 500; guard++) {
    const c = weekCount()
    const need = muscles.filter((m) => !stuck.has(m) && (c[m] ?? 0) < (targets[m] ?? 0))
      .sort((a, b) => ((c[a] ?? 0) / targets[a]!) - ((c[b] ?? 0) / targets[b]!))
    if (!need.length) break
    const m = need[0]
    let best: [number, number] | null = null
    raw.forEach((s, si) => s.ex.forEach((e, ei) => {
      if (!e.primary.includes(m) || e.pattern === 'buik' || sets[si][ei] >= MAX_SETS_PER_EXERCISE) return
      const fits = [...e.primary.map((x) => [x, 1] as const), ...e.secondary.map((x) => [x, 0.5] as const)]
        .every(([x, add]) => sessionCount(si, x) + add <= MAX_SETS_PER_MUSCLE_PER_SESSION)
      if (!fits) return
      if (!best) { best = [si, ei]; return }
      const [bs, be] = best
      const cur = sets[si][ei], old = sets[bs][be]
      if (cur < old || (cur === old && e.kind === 'samengesteld' && raw[bs].ex[be].kind !== 'samengesteld')) best = [si, ei]
    }))
    if (!best) {
      // Geen ruimte meer in bestaande oefeningen: voeg een extra oefening voor deze spier toe
      const added = addExtraExercise(m)
      if (!added) stuck.add(m)
      continue
    }
    const [bs, be] = best as [number, number]
    sets[bs][be]++
  }

  // 4. Afronden
  return raw.map((s, si) => {
    let firstCompound = true
    const exercises: PlannedExercise[] = s.ex.map((e, ei) => {
      const warm = e.kind === 'samengesteld' && firstCompound && e.pattern !== 'buik' ? 2 : 0
      if (warm) firstCompound = false
      return { exerciseId: e.id, sets: sets[si][ei], reps: REP_RANGE[e.kind], rpe: RPE_RANGE[e.kind], restSec: restFor(e), warmupSets: warm }
    })
    return { name: s.name, exercises, estMinutes: estimateMinutes(exercises) }
  })
}

/** Telt sets per spier per week (fractioneel) voor een set sessies. */
export function weeklyVolume(sessions: Session[]): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const s of sessions) for (const p of s.exercises) {
    const e = EXERCISE_BY_ID[p.exerciseId]
    for (const m of e.primary) out[m] = (out[m] ?? 0) + p.sets
    for (const m of e.secondary) out[m] = (out[m] ?? 0) + p.sets * 0.5
  }
  return out
}

/** Hoe vaak per week een spier direct (primair) getraind wordt. */
export function weeklyFrequency(sessions: Session[]): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const s of sessions) {
    const hit = new Set(s.exercises.flatMap((p) => EXERCISE_BY_ID[p.exerciseId].primary))
    for (const m of hit) out[m] = (out[m] ?? 0) + 1
  }
  return out
}

// ---------- Weekschema ----------
export interface DayPlan {
  day: Weekday
  session: string | null
  sports: SportType[]
  goingOut: boolean
  notes: string[]
}

export interface ScheduleInput {
  sessions: string[]
  sports: Record<SportType, Weekday[]>
  outDays: Weekday[]
}

const next = (d: number) => (d + 1) % 7
const prev = (d: number) => (d + 6) % 7
const dist = (a: number, b: number) => Math.min((a - b + 7) % 7, (b - a + 7) % 7)

function combos(n: number, k: number): number[][] {
  const out: number[][] = []
  const rec = (start: number, acc: number[]) => {
    if (acc.length === k) { out.push([...acc]); return }
    for (let i = start; i < n; i++) rec(i + 1, [...acc, i])
  }
  rec(0, [])
  return out
}

/** Strafpunten voor een indeling; lager = beter. */
export function schedulePenalty(assign: Map<number, string>, input: ScheduleInput): number {
  const { sports, outDays } = input
  const football = new Set([...sports.voetbaltraining, ...sports.voetbalwedstrijd])
  const matches = new Set(sports.voetbalwedstrijd)
  let p = 0
  for (const [d, name] of assign) {
    if (football.has(d as Weekday)) p += 100
    if (outDays.includes(d as Weekday)) p += 60
    if (outDays.includes(prev(d) as Weekday)) p += 40
    if (sports.tennis.includes(d as Weekday)) p += 30
    if (sports.hardlopen.includes(d as Weekday)) p += 10
    const legs = isLegSession(name) ? 1 : isFullBody(name) ? 0.5 : 0
    if (legs) {
      if (matches.has(next(d) as Weekday)) p += 80 * legs
      for (const o of outDays) p += Math.max(0, 3 - dist(d, o)) * 10 * legs
    }
    if (assign.has(next(d)) && assign.has(next(next(d)))) p += 10
  }
  return p
}

export function scheduleWeek(input: ScheduleInput): DayPlan[] {
  const n = input.sessions.length
  let best: { p: number; assign: Map<number, string> } | null = null
  for (const days of combos(7, n)) {
    for (let r = 0; r < n; r++) {
      const assign = new Map(days.map((d, i) => [d, input.sessions[(i + r) % n]]))
      const p = schedulePenalty(assign, input)
      if (!best || p < best.p) best = { p, assign }
    }
  }
  const football = new Set([...input.sports.voetbaltraining, ...input.sports.voetbalwedstrijd])
  return Array.from({ length: 7 }, (_, d) => {
    const day = d as Weekday
    const session = best?.assign.get(d) ?? null
    const sports = (Object.keys(input.sports) as SportType[]).filter((s) => input.sports[s].includes(day))
    const notes: string[] = []
    if (session && football.has(day)) notes.push('Gym en voetbal op dezelfde dag: houd minstens 6 uur ertussen.')
    if (session && input.outDays.includes(day)) notes.push('Uitgaansdag: train licht of schuif deze sessie op.')
    if (session && input.outDays.includes(prev(d) as Weekday)) notes.push('Dag na het uitgaan: houd het licht.')
    if (session && isLegSession(session) && input.sports.voetbalwedstrijd.includes(next(d) as Weekday)) notes.push('Morgen wedstrijd: beentraining extra licht houden.')
    return { day, session, sports, goingOut: input.outDays.includes(day), notes }
  })
}

// ---------- Alles samen ----------
export interface TrainingPlan { sessions: Session[]; week: DayPlan[] }

export function planFromProfileTraining(p: Profile, swaps: Record<string, string> = {}): TrainingPlan | null {
  if (!p.experience) return null
  const available = availableFrom(p.location, p.equipment)
  const sessions = buildSessions({
    daysPerWeek: p.daysPerWeek, experience: p.experience, focus: focusMuscles(p.focus),
    available, injured: injuredJoints(p.injuries),
  }).map((s) => ({
    ...s,
    exercises: s.exercises.map((e, i) => {
      const swap = swaps[`${s.name}#${i}`]
      // Alleen toepassen als de wissel nog bij dezelfde spier hoort (sjablonen kunnen veranderen)
      const ok = swap && EXERCISE_BY_ID[swap] && EXERCISE_BY_ID[swap].primary[0] === EXERCISE_BY_ID[e.exerciseId].primary[0]
      return ok ? { ...e, exerciseId: swap } : e
    }),
  }))
  const outDays = p.outFrequency && p.outFrequency !== 'nooit' ? p.outDays : []
  const week = scheduleWeek({ sessions: sessions.map((s) => s.name), sports: p.sports, outDays })
  return { sessions, week }
}
