/** Dagmenu's: filteren, vervangen, porties schalen en binnen de marges houden. */
import { FOOD, FOODS, type Allergen, type Food } from '../data/foods'
import { RECIPE, RECIPES, type MealType, type Recipe, type Role } from '../data/recipes'

export const KCAL_MARGIN = 0.05
export const PROTEIN_MARGIN_G = 10

// ---------- Filters ----------
export interface FoodFilters { allergies: string[]; diet: string; dislikes: string[]; cookingLevel?: 'basis' | 'gemiddeld' | 'goed' | null }

const DIET_BLOCK: Record<string, (f: Food) => boolean> = {
  geen: () => false,
  vegetarisch: (f) => f.tags.includes('vlees') || f.tags.includes('vis'),
  pescotarisch: (f) => f.tags.includes('vlees'),
  veganistisch: (f) => f.tags.some((t) => ['vlees', 'vis', 'zuivel', 'ei'].includes(t)) || f.id === 'honing',
  halal: (f) => f.tags.includes('varken'),
  'geen-varken': (f) => f.tags.includes('varken'),
}

const norm = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function isDisliked(f: Food, dislikes: string[]): boolean {
  const d = dislikes.map(norm)
  return f.keywords.some((k) => d.includes(norm(k))) || d.includes(norm(f.name))
}

export function hasAllergen(f: Food, allergies: string[]): boolean {
  return f.allergens.some((a) => allergies.includes(a as Allergen))
}

export function foodAllowed(f: Food, fl: FoodFilters): boolean {
  return !hasAllergen(f, fl.allergies) && !(DIET_BLOCK[fl.diet] ?? DIET_BLOCK.geen)(f) && !isDisliked(f, fl.dislikes)
}

/** Beste vervanger uit dezelfde groep met vergelijkbare macro's. */
export function substitute(f: Food, fl: FoodFilters): Food | null {
  // Merkproducten (Upfront) niet vervangen: dan klopt het gerecht niet meer → gerecht valt weg
  if (f.group === 'upfront') return null
  const options = FOODS.filter((o) => o.id !== f.id && o.group === f.group && foodAllowed(o, fl))
  if (!options.length) return null
  const dist = (o: Food) => Math.abs(o.kcal - f.kcal) / 10 + Math.abs(o.p - f.p) * 2 + Math.abs(o.c - f.c) / 2 + Math.abs(o.f - f.f)
  return options.sort((a, b) => dist(a) - dist(b))[0]
}

export interface MenuIngredient {
  food: string
  g: number
  role: Role
  /** Naam van het oorspronkelijke ingrediënt als het vervangen is */
  replaced?: string
  /** Gram minder door bijsturen na het uitgaan */
  cut?: number
  /** Receptportie (na vervangen), voor de grenzen bij het schalen */
  base?: number
  /** Toegevoegde aanvulling (niet uit het recept) */
  extra?: boolean
}

/** Absolute maxima per maaltijd voor ingrediënten waar je snel te veel van neemt. */
const ABS_MAX: Record<string, number> = { olie: 20, pindakaas: 30, noten: 30, melk: 400, sojadrink: 400, honing: 15, avocado: 140, hummus: 60 }

export function bounds(i: MenuIngredient): { lo: number; hi: number } {
  const base = i.base ?? i.g
  const lo = base * (i.role === 'p' ? 0.45 : 0.35)
  const hi = Math.min(base * (FOOD[i.food].unit ? 2 : 2.5), ABS_MAX[i.food] ?? Infinity)
  return { lo, hi: Math.max(hi, lo) }
}

const LEVELS = { basis: 0, gemiddeld: 1, goed: 2 } as const

/** Recept klaarmaken voor deze persoon: vervangen wat niet mag, of null als het niet kan. */
export function prepareRecipe(r: Recipe, fl: FoodFilters): MenuIngredient[] | null {
  if (fl.cookingLevel && LEVELS[r.level] > LEVELS[fl.cookingLevel]) return null
  const out: MenuIngredient[] = []
  for (const ing of r.ingredients) {
    const f = FOOD[ing.food]
    if (foodAllowed(f, fl)) { out.push({ ...ing, base: ing.g }); continue }
    const sub = substitute(f, fl)
    if (!sub) {
      if (ing.role === 'x' || ing.role === 'v') continue // smaakmaker/bijgerecht mag weg
      return null
    }
    // Eiwitbron: zelfde hoeveelheid eiwit; anders: zelfde kcal
    const g = ing.role === 'p' && sub.p > 0 ? (ing.g * f.p) / sub.p : (ing.g * f.kcal) / Math.max(1, sub.kcal)
    out.push({ food: sub.id, g, role: ing.role, replaced: f.name, base: g })
  }
  return out.some((i) => i.role === 'p') ? out : null
}

// ---------- Rekenen ----------
export interface Macro { kcal: number; p: number; c: number; f: number }
export const zero = (): Macro => ({ kcal: 0, p: 0, c: 0, f: 0 })
export function macrosOf(ings: MenuIngredient[]): Macro {
  const m = zero()
  for (const i of ings) {
    const f = FOOD[i.food]; const k = i.g / 100
    m.kcal += f.kcal * k; m.p += f.p * k; m.c += f.c * k; m.f += f.f * k
  }
  return m
}

export function roundIngredient(i: MenuIngredient): MenuIngredient {
  const f = FOOD[i.food]
  if (f.unit) return { ...i, g: Math.max(1, Math.round(i.g / f.unit.g)) * f.unit.g }
  const step = f.step ?? 5
  return { ...i, g: Math.max(step, Math.round(i.g / step) * step) }
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

/** Schaal eiwitbronnen (sp) en koolhydraat/vet-bronnen (sc) naar het doel van deze maaltijd. */
export function scaleMeal(ings: MenuIngredient[], kcal: number, protein: number): MenuIngredient[] {
  const part = (roles: Role[]) => macrosOf(ings.filter((i) => roles.includes(i.role)))
  const P = part(['p']), C = part(['c', 'f']), X = part(['v', 'x'])
  const tp = protein - X.p, tk = kcal - X.kcal
  const det = P.p * C.kcal - C.p * P.kcal
  let sp: number, sc: number
  if (Math.abs(det) > 1e-6 && C.kcal > 0) {
    sp = (tp * C.kcal - C.p * tk) / det
    sc = (P.p * tk - P.kcal * tp) / det
  } else { sp = P.p ? tp / P.p : 1; sc = C.kcal ? (tk - sp * P.kcal) / C.kcal : 1 }
  sp = clamp(sp, 0.6, 2.5); sc = clamp(sc, 0.5, 2.5)
  return ings.map((i) => {
    const g = i.g * (i.role === 'p' ? sp : i.role === 'c' || i.role === 'f' ? sc : 1)
    const b = bounds(i)
    return roundIngredient({ ...i, g: clamp(g, b.lo, b.hi) })
  })
}

// ---------- Maaltijdmomenten ----------
export interface Slot { type: MealType; kcalShare: number }

/** Minstens 4 eetmomenten (eiwit verdelen over ≥ 4 momenten). */
export function mealSlots(mealsPerDay: number): Slot[] {
  const n = Math.max(4, Math.min(6, mealsPerDay))
  const snacks = n - 3
  return [
    { type: 'ontbijt', kcalShare: 0.25 },
    ...(snacks >= 2 ? [{ type: 'tussendoor' as const, kcalShare: 0.2 / snacks }] : []),
    { type: 'lunch', kcalShare: 0.25 },
    { type: 'tussendoor', kcalShare: 0.2 / snacks },
    { type: 'avond', kcalShare: 0.3 },
    ...(snacks >= 3 ? [{ type: 'tussendoor' as const, kcalShare: 0.2 / snacks }] : []),
  ]
}

export interface MenuMeal { type: MealType; recipeId: string; ingredients: MenuIngredient[] }
export interface MenuDay { date: string; meals: MenuMeal[] }
export interface DayTarget { kcal: number; protein: number }

export const dayMacros = (d: MenuDay) => macrosOf(d.meals.flatMap((m) => m.ingredients))

export function withinMargin(d: MenuDay, t: DayTarget): boolean {
  const m = dayMacros(d)
  return Math.abs(m.kcal - t.kcal) <= t.kcal * KCAL_MARGIN && Math.abs(m.p - t.protein) <= PROTEIN_MARGIN_G
}

/**
 * Kleine correcties tot de dag binnen de marges valt.
 * Per stap: probeer elk ingrediënt (eiwit-, koolhydraat- of vetbron) één portiestap omhoog of omlaag
 * en kies de stap die kcal én eiwit het dichtst bij het doel brengt.
 */
export function fixDay(d: MenuDay, t: DayTarget): MenuDay {
  const day: MenuDay = { ...d, meals: d.meals.map((m) => ({ ...m, ingredients: m.ingredients.map((i) => ({ ...i })) })) }
  const stepOf = (i: MenuIngredient) => { const f = FOOD[i.food]; return f.unit ? f.unit.g : (f.step ?? 5) }
  const err = (kcal: number, p: number) => ((kcal - t.kcal) / (t.kcal * KCAL_MARGIN)) ** 2 + ((p - t.protein) / PROTEIN_MARGIN_G) ** 2
  // Kleine straf voor porties die ver van het recept afwijken, zodat correcties over meerdere ingrediënten verdeeld worden
  const reg = (i: MenuIngredient, g: number) => 0.15 * Math.log(g / (i.base ?? i.g)) ** 2
  const adjustable = day.meals.flatMap((m) => m.ingredients).filter((i) => i.role !== 'v' && i.role !== 'x')
  let m = dayMacros(day)
  for (let k = 0; k < 300; k++) {
    const cur = err(m.kcal, m.p)
    if (Math.abs(m.kcal - t.kcal) <= t.kcal * KCAL_MARGIN * 0.6 && Math.abs(m.p - t.protein) <= PROTEIN_MARGIN_G * 0.6) break
    let best: { i: MenuIngredient; dg: number; e: number } | null = null
    for (const i of adjustable) {
      const f = FOOD[i.food], st = stepOf(i)
      for (const dir of [1, -1]) {
        const dg = dir * st, b = bounds(i), ng = i.g + dg
        if (ng < Math.max(st, b.lo - st / 2) || ng > b.hi + st / 2) continue
        const e = err(m.kcal + (f.kcal * dg) / 100, m.p + (f.p * dg) / 100) + reg(i, ng) - reg(i, i.g)
        if (!best || e < best.e) best = { i, dg, e }
      }
    }
    if (!best || best.e >= cur - 1e-9) break
    best.i.g += best.dg
    m = dayMacros(day)
  }
  return day
}

// ---------- Kiezen ----------
export function hashStr(s: string): number {
  let h = 2166136261
  for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/** Drukke dag (school/werk): snel ontbijt, lunch en tussendoor om mee te nemen. */
export interface DayContext { busy: boolean; breakfastMax: number }
export const NORMAL_DAY: DayContext = { busy: false, breakfastMax: 5 }

export function fitsBusyDay(r: Recipe, ctx: DayContext): boolean {
  if (!ctx.busy) return !r.busyOnly
  if (r.meal === 'ontbijt') return r.minutes <= ctx.breakfastMax || !!r.prep
  if (r.meal === 'lunch' || r.meal === 'tussendoor') return !!r.togo
  return true
}

export function candidatesFor(type: MealType, fl: FoodFilters, ctx: DayContext = NORMAL_DAY): { recipe: Recipe; ings: MenuIngredient[] }[] {
  const all = RECIPES.filter((r) => r.meal === type)
    .map((recipe) => ({ recipe, ings: prepareRecipe(recipe, fl) }))
    .filter((x): x is { recipe: Recipe; ings: MenuIngredient[] } => x.ings !== null)
  const busy = all.filter((x) => fitsBusyDay(x.recipe, ctx))
  return busy.length ? busy : all.filter((x) => !x.recipe.busyOnly) // nooit een lege keuze
}

export function buildMeal(recipeId: string, fl: FoodFilters, kcal: number, protein: number): MenuMeal | null {
  const r = RECIPE[recipeId]
  const ings = r && prepareRecipe(r, fl)
  if (!ings) return null
  return { type: r.meal, recipeId, ingredients: scaleMeal(ings, kcal, protein) }
}

/** Simpele aanvullingen als recepten alleen het doel niet halen. */
const EXTRAS_KCAL: { food: string; g: number; role: Role }[] = [
  { food: 'noten', g: 30, role: 'f' }, { food: 'havermout', g: 50, role: 'c' }, { food: 'banaan', g: 115, role: 'c' },
  { food: 'avocado', g: 70, role: 'f' }, { food: 'rijstwafel', g: 22.5, role: 'c' }, { food: 'appel', g: 150, role: 'c' },
  { food: 'brood', g: 35, role: 'c' },
]
const EXTRAS_PROTEIN: { food: string; g: number; role: Role }[] = [
  { food: 'kwark', g: 150, role: 'p' }, { food: 'skyr', g: 150, role: 'p' }, { food: 'huttenkase', g: 100, role: 'p' },
  { food: 'kipbeleg', g: 45, role: 'p' }, { food: 'sojayoghurt', g: 150, role: 'p' }, { food: 'ei', g: 55, role: 'p' },
]

function addExtras(d: MenuDay, t: DayTarget, fl: FoodFilters): MenuDay {
  let day = fixDay(d, t)
  for (let k = 0; k < 14 && !withinMargin(day, t); k++) {
    const m = dayMacros(day)
    const needProtein = t.protein - m.p > PROTEIN_MARGIN_G * 0.6
    const needKcal = t.kcal - m.kcal > t.kcal * KCAL_MARGIN * 0.6
    if (!needProtein && !needKcal) break
    const list = needProtein ? EXTRAS_PROTEIN : EXTRAS_KCAL
    const used = new Set(day.meals.flatMap((x) => x.ingredients.filter((i) => i.extra).map((i) => i.food)))
    const usedCount = (food: string) => day.meals.flatMap((x) => x.ingredients).filter((i) => i.extra && i.food === food).length
    const allowed = list.filter((e) => foodAllowed(FOOD[e.food], fl))
    const pick = allowed.find((e) => !used.has(e.food)) ?? [...allowed].sort((a, b) => usedCount(a.food) - usedCount(b.food))[0]
    if (!pick) break
    // Bij het moment met de minste aanvullingen, liefst een tussendoortje
    const order = day.meals.map((meal, idx) => ({ idx, n: meal.ingredients.filter((i) => i.extra).length + (meal.type === 'tussendoor' ? 0 : 0.5) }))
      .sort((a, b) => a.n - b.n)
    const target = order[0].idx
    day = {
      ...day,
      meals: day.meals.map((meal, idx) => idx !== target ? meal : { ...meal, ingredients: [...meal.ingredients, { ...pick, role: 'x' as Role, base: pick.g, extra: true }] }),
    }
    day = fixDay(day, t)
  }
  return day
}

function buildDayOnce(date: string, slots: Slot[], t: DayTarget, fl: FoodFilters, prev: MenuDay | undefined, fixed: Record<number, string>, attempt: number, weekUsed: Set<string>, ctx: DayContext): MenuDay {
  const usedToday = new Set<string>()
  const pPerSlot = t.protein / slots.length
  const meals = slots.map((s, idx) => {
    const cands = candidatesFor(s.type, fl, ctx)
    let recipeId = fixed[idx] && cands.some((c) => c.recipe.id === fixed[idx]) ? fixed[idx] : ''
    if (!recipeId && cands.length) {
      const start = (hashStr(`${date}#${idx}`) + attempt * (idx + 1)) % cands.length
      // Eerst iets wat deze week nog niet op het menu stond, anders alleen niet vandaag/gisteren
      for (const strict of [true, false]) {
        for (let k = 0; k < cands.length && !recipeId; k++) {
          const c = cands[(start + k) % cands.length].recipe.id
          if (!usedToday.has(c) && prev?.meals[idx]?.recipeId !== c && (!strict || !weekUsed.has(c))) recipeId = c
        }
        if (recipeId) break
      }
      recipeId ||= cands[start].recipe.id
    }
    usedToday.add(recipeId)
    return buildMeal(recipeId, fl, t.kcal * s.kcalShare, pPerSlot)
  }).filter((m): m is MenuMeal => m !== null)
  return addExtras({ date, meals }, t, fl)
}

/** Probeert een paar combinaties en kiest de beste: binnen de marges, met zo min mogelijk aanvullingen. */
export function buildDay(date: string, slots: Slot[], t: DayTarget, fl: FoodFilters, prev?: MenuDay, fixed: Record<number, string> = {}, weekUsed: Set<string> = new Set(), ctx: DayContext = NORMAL_DAY): MenuDay {
  const allFixed = slots.every((_, i) => fixed[i])
  let best: { day: MenuDay; score: number } | null = null
  for (let attempt = 0; attempt < (allFixed ? 1 : 6); attempt++) {
    const day = buildDayOnce(date, slots, t, fl, prev, fixed, attempt, weekUsed, ctx)
    const m = dayMacros(day)
    const extras = day.meals.flatMap((x) => x.ingredients).filter((i) => i.extra).length
    const score = (withinMargin(day, t) ? 0 : 1000) + extras * 10 + Math.abs(m.kcal - t.kcal) / 50 + Math.abs(m.p - t.protein)
    if (!best || score < best.score) best = { day, score }
    if (withinMargin(day, t) && extras === 0) break
  }
  return best!.day
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export function mondayOf(d: Date): string {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7))
  return x.toISOString().slice(0, 10)
}

/** Weekmenu vanaf maandag. `fixed` = gekozen gerechten per 'datum#moment'. `ctxFor` = drukke dag of niet, per dag (0 = maandag). */
export function buildWeek(monday: string, slots: Slot[], t: DayTarget, fl: FoodFilters, fixed: Record<string, string> = {}, ctxFor: (dayIndex: number) => DayContext = () => NORMAL_DAY): MenuDay[] {
  const days: MenuDay[] = []
  for (let i = 0; i < 7; i++) {
    const date = addDays(monday, i)
    const fx: Record<number, string> = {}
    slots.forEach((_, idx) => { if (fixed[`${date}#${idx}`]) fx[idx] = fixed[`${date}#${idx}`] })
    const weekUsed = new Set(days.flatMap((d) => d.meals.map((m) => m.recipeId)))
    days.push(buildDay(date, slots, t, fl, days[i - 1], fx, weekUsed, ctxFor(i)))
  }
  return days
}

/** Gerechten die op dit moment kunnen zonder dat de dag buiten de marge valt. */
export function swapOptions(day: MenuDay, idx: number, slots: Slot[], t: DayTarget, fl: FoodFilters, ctx: DayContext = NORMAL_DAY): string[] {
  const type = day.meals[idx].type
  return candidatesFor(type, fl, ctx).map((c) => c.recipe.id).filter((id) => id !== day.meals[idx].recipeId).filter((id) => {
    const fx: Record<number, string> = {}
    day.meals.forEach((m, i) => { fx[i] = i === idx ? id : m.recipeId })
    return withinMargin(buildDay(day.date, slots, t, fl, undefined, fx, new Set(), ctx), t)
  })
}
