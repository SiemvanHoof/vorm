import Dexie, { type EntityTable } from 'dexie'
import type { Workout } from './logic/workout'

/** Losse instellingen (sleutel → waarde). Volgende stappen voegen tabellen toe (profiel, workouts, gewicht, ...). */
export interface Setting {
  key: string
  value: unknown
}

/** Eén regel per dag: ochtendgewicht en/of slaap. */
export interface DayLog { date: string; kg?: number; sleepH?: number }
/** Omtrekmetingen in cm. */
export interface Measurement { date: string; waist?: number; chest?: number; arm?: number; thigh?: number; hips?: number }
/** Voortgangsfoto, verkleind opgeslagen als data-URL (blijft op je telefoon). */
export interface ProgressPhoto { id?: number; date: string; dataUrl: string }

export const db = new Dexie('vorm') as Dexie & {
  settings: EntityTable<Setting, 'key'>
  workouts: EntityTable<Workout, 'id'>
  days: EntityTable<DayLog, 'date'>
  measurements: EntityTable<Measurement, 'date'>
  photos: EntityTable<ProgressPhoto, 'id'>
}

db.version(1).stores({
  settings: 'key',
})
db.version(2).stores({
  settings: 'key',
  workouts: '++id, session, startedAt',
})
db.version(3).stores({
  settings: 'key',
  workouts: '++id, session, startedAt',
  days: 'date',
  measurements: 'date',
  photos: '++id, date',
})

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key)
  return row ? (row.value as T) : fallback
}

export async function setSetting(key: string, value: unknown) {
  await db.settings.put({ key, value })
}

/** Alle tabellen als één JSON-object (voor back-up). */
export async function exportAll() {
  const data: Record<string, unknown[]> = {}
  for (const table of db.tables) data[table.name] = await table.toArray()
  return { app: 'vorm', version: 1, exportedAt: new Date().toISOString(), data }
}

/** Vervangt alle lokale data door de inhoud van een export. */
export async function importAll(json: unknown) {
  const parsed = json as { app?: string; data?: Record<string, unknown[]> }
  if (parsed?.app !== 'vorm' || !parsed.data) throw new Error('Dit is geen VORM-back-up.')
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
      const rows = parsed.data![table.name]
      if (Array.isArray(rows)) await table.bulkPut(rows)
    }
  })
}

/** Opruimen van oude gegevens die de app niet meer gebruikt (bijv. opgehaalde productfoto's). */
export async function cleanupOldData() {
  await db.settings.bulkDelete(['productPhotos', 'offPhotos'])
  try { if ('caches' in window) await caches.delete('productfotos') } catch { /* geen cache-API */ }
}
