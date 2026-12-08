import { useCallback, useEffect, useState } from 'react'
import { db, getSetting, setSetting, type DayLog, type Measurement, type ProgressPhoto } from '../db'
import type { Workout } from '../logic/workout'

export interface AdjustLogEntry { week: number; change: number; uitleg: string; at: number }

/** Alles wat je bijhoudt: gewicht en slaap per dag, metingen, foto's, workouts en wekelijkse aanpassingen. */
export function useTracking() {
  const [ready, setReady] = useState(false)
  const [days, setDays] = useState<DayLog[]>([])
  const [measurements, setMeasurements] = useState<Measurement[]>([])
  const [photos, setPhotos] = useState<ProgressPhoto[]>([])
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [planStart, setPlanStart] = useState(Date.now())
  const [adjustLog, setAdjustLog] = useState<AdjustLogEntry[]>([])

  useEffect(() => {
    (async () => {
      setDays(await db.days.orderBy('date').toArray())
      setMeasurements(await db.measurements.orderBy('date').toArray())
      setPhotos(await db.photos.orderBy('date').toArray())
      setWorkouts((await db.workouts.toArray()).filter((w) => w.finishedAt))
      setPlanStart(await getSetting('planStart', Date.now()))
      setAdjustLog(await getSetting('adjustLog', []))
      setReady(true)
    })()
  }, [])

  /** Gewicht en/of slaap van een dag opslaan; leeg veld = weghalen. */
  const logDay = useCallback(async (date: string, patch: Partial<Omit<DayLog, 'date'>>) => {
    const cur = (await db.days.get(date)) ?? { date }
    const next: DayLog = { ...cur, ...patch }
    for (const k of ['kg', 'sleepH'] as const) if (next[k] === undefined || Number.isNaN(next[k])) delete next[k]
    if (next.kg === undefined && next.sleepH === undefined) await db.days.delete(date)
    else await db.days.put(next)
    setDays(await db.days.orderBy('date').toArray())
  }, [])

  const saveMeasurement = useCallback(async (m: Measurement) => {
    await db.measurements.put(m)
    setMeasurements(await db.measurements.orderBy('date').toArray())
  }, [])

  const addPhoto = useCallback(async (p: ProgressPhoto) => {
    await db.photos.add(p)
    setPhotos(await db.photos.orderBy('date').toArray())
  }, [])

  const deletePhoto = useCallback(async (id: number) => {
    await db.photos.delete(id)
    setPhotos(await db.photos.orderBy('date').toArray())
  }, [])

  const logAdjustment = useCallback(async (e: AdjustLogEntry) => {
    const next = [...adjustLog.filter((x) => x.week !== e.week), e]
    setAdjustLog(next); await setSetting('adjustLog', next)
  }, [adjustLog])

  return { ready, days, measurements, photos, workouts, planStart, adjustLog, logDay, saveMeasurement, addPhoto, deletePhoto, logAdjustment }
}
export type Tracking = ReturnType<typeof useTracking>
