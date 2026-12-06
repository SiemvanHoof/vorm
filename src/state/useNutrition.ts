import { useCallback, useEffect, useMemo, useState } from 'react'
import { getSetting, setSetting } from '../db'
import { planFromProfile } from '../logic/energy'
import { applyCut, cutsPerDay, defaultOutPlan, type Counts, type OutPlan } from '../logic/goingOut'
import { addDays, buildWeek, mealSlots, mondayOf, type DayContext, type DayTarget, type FoodFilters, type MenuDay } from '../logic/menu'
import { isBusyDay, type Profile, type Weekday } from '../logic/profile'
import { shoppingList, type ShopGroup } from '../logic/shopping'

export interface ShoppingSnapshot { monday: string; createdAt: number; groups: ShopGroup[]; checked: string[] }

export function filtersOf(p: Profile): FoodFilters {
  return { allergies: p.allergies.filter((a) => a !== 'Geen'), diet: p.diet, dislikes: p.dislikes, cookingLevel: p.cookingLevel }
}

export function useNutrition(profile: Profile | null) {
  const [ready, setReady] = useState(false)
  const [swaps, setSwaps] = useState<Record<string, string>>({})
  const [outPlan, setOutPlan] = useState<OutPlan>({})
  const [seeded, setSeeded] = useState<string[]>([])
  const [shopping, setShopping] = useState<Record<string, ShoppingSnapshot>>({})

  useEffect(() => {
    (async () => {
      setSwaps(await getSetting('mealSwaps', {}))
      setOutPlan(await getSetting('outPlan', {}))
      setSeeded(await getSetting('outSeeded', []))
      setShopping(await getSetting('shopping', {}))
      setReady(true)
    })()
  }, [])

  const energy = useMemo(() => (profile ? planFromProfile(profile) : null), [profile])
  const target: DayTarget | null = energy ? { kcal: energy.target.kcal, protein: energy.macros.proteinG } : null
  const slots = useMemo(() => mealSlots(profile?.mealsPerDay ?? 4), [profile?.mealsPerDay])
  const filters = useMemo(() => (profile ? filtersOf(profile) : null), [profile])

  /** Uitgaansdagen uit de vragenlijst één keer per week klaarzetten (daarna zelf aan te passen). */
  const seedWeek = useCallback((monday: string) => {
    if (!profile || !ready || seeded.includes(monday)) return
    const add = defaultOutPlan(profile, monday)
    const nextPlan = { ...add, ...outPlan }
    const nextSeeded = [...seeded, monday]
    setOutPlan(nextPlan); setSeeded(nextSeeded)
    setSetting('outPlan', nextPlan); setSetting('outSeeded', nextSeeded)
  }, [profile, ready, seeded, outPlan])

  /** Per dag van de week (0 = maandag): school/werk of niet. */
  const ctxFor = useCallback((i: number): DayContext => ({
    busy: profile ? isBusyDay(profile, i as Weekday) : false,
    breakfastMax: profile?.busyBreakfastMax ?? 5,
  }), [profile])

  const cuts = useMemo(() => (energy ? cutsPerDay(outPlan, energy.target.kcal, energy.rmr) : {}), [outPlan, energy])

  /** Weekmenu met de kleinere porties na het uitgaan al verwerkt. */
  const week = useCallback((monday: string): { base: MenuDay[]; days: MenuDay[] } | null => {
    if (!target || !filters) return null
    const base = buildWeek(monday, slots, target, filters, swaps, ctxFor)
    return { base, days: base.map((d) => applyCut(d, cuts[d.date] ?? 0, target.protein)) }
  }, [target, filters, slots, swaps, cuts, ctxFor])

  const [menuChangedAt, setMenuChangedAt] = useState(0)
  useEffect(() => { getSetting('menuChangedAt', 0).then(setMenuChangedAt) }, [])

  /** Wissel één gerecht. De andere gerechten van die dag blijven staan; alleen hun porties passen zich aan. */
  const setSwap = (day: MenuDay, idx: number, recipeId: string) => {
    const next = { ...swaps }
    day.meals.forEach((m, i) => { next[`${day.date}#${i}`] = i === idx ? recipeId : m.recipeId })
    setSwaps(next); setSetting('mealSwaps', next)
    const t = Date.now(); setMenuChangedAt(t); setSetting('menuChangedAt', t)
  }

  const setOut = (date: string, entry: { expected: Counts; actual?: Counts } | null) => {
    const next = { ...outPlan }
    if (entry) next[date] = entry; else delete next[date]
    setOutPlan(next); setSetting('outPlan', next)
  }

  const makeShopping = (monday: string) => {
    const w = week(monday)
    if (!w) return
    const snap: ShoppingSnapshot = { monday, createdAt: Date.now(), groups: shoppingList(w.days), checked: [] }
    const next = { ...shopping, [monday]: snap }
    setShopping(next); setSetting('shopping', next)
  }
  const toggleChecked = (monday: string, food: string) => {
    const s = shopping[monday]; if (!s) return
    const checked = s.checked.includes(food) ? s.checked.filter((f) => f !== food) : [...s.checked, food]
    const next = { ...shopping, [monday]: { ...s, checked } }
    setShopping(next); setSetting('shopping', next)
  }

  return {
    ready, energy, target, menuChangedAt, ctxFor, slots, filters, outPlan, cuts, shopping,
    week, seedWeek, setSwap, setOut, makeShopping, toggleChecked,
    thisMonday: mondayOf(new Date()), nextMonday: addDays(mondayOf(new Date()), 7),
  }
}

export type Nutrition = ReturnType<typeof useNutrition>
