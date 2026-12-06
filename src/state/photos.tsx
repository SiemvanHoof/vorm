import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FOODS } from '../data/foods'
import { PHOTO_TITLES } from '../data/productPhotos'
import { getSetting, setSetting } from '../db'
import { OFF_ARTIST, OFF_LICENSE, OFF_SEARCH_INTERVAL_MS, offProductPage, searchOff, type OffPhoto } from '../logic/off'
import { fetchPhotos, type PhotoMap } from '../logic/photos'

const VERSION = 1
const MAX_AGE = 30 * 86_400_000
interface Cache { version: number; fetchedAt: number; map: PhotoMap }
type OffEntry = OffPhoto | { none: true; at: number }

export interface ShownPhoto { url: string; artist: string; license: string; page: string; source: 'off' | 'wiki' }
interface Ctx { photos: Record<string, ShownPhoto>; progress: { done: number; total: number; running: boolean } }

const PhotoCtx = createContext<Ctx>({ photos: {}, progress: { done: 0, total: 0, running: false } })
export const usePhotos = () => useContext(PhotoCtx).photos
export const usePhotoProgress = () => useContext(PhotoCtx).progress

/**
 * Foto's per product, in deze volgorde: Open Food Facts (echte Jumbo-verpakking) → Wikipedia → tekening.
 * Alles wordt op de telefoon bewaard; Open Food Facts wordt op de achtergrond rustig doorzocht.
 */
export function PhotoProvider({ children }: { children: ReactNode }) {
  const [wiki, setWiki] = useState<PhotoMap>({})
  const [off, setOff] = useState<Record<string, OffEntry>>({})
  const [running, setRunning] = useState(false)

  // Wikipedia (reserve)
  useEffect(() => {
    let alive = true
    ;(async () => {
      const cache = await getSetting<Cache | null>('productPhotos', null)
      if (cache) setWiki(cache.map)
      const stale = !cache || cache.version !== VERSION || Date.now() - cache.fetchedAt > MAX_AGE
      if (stale && navigator.onLine) {
        const fresh = await fetchPhotos(PHOTO_TITLES).catch(() => null)
        if (fresh && Object.keys(fresh).length && alive) {
          setWiki(fresh)
          await setSetting('productPhotos', { version: VERSION, fetchedAt: Date.now(), map: fresh } satisfies Cache)
        }
      }
    })()
    return () => { alive = false }
  }, [])

  // Open Food Facts (voorkeur), één zoekopdracht per 6,5 s
  useEffect(() => {
    let alive = true
    ;(async () => {
      const store = await getSetting<Record<string, OffEntry>>('offPhotos', {})
      if (!alive) return
      setOff(store)
      const todo = FOODS.filter((f) => {
        const e = store[f.id]
        return !e || ('none' in e && Date.now() - e.at > MAX_AGE)
      })
      if (!todo.length || !navigator.onLine) return
      setRunning(true)
      for (const f of todo) {
        if (!alive || !navigator.onLine) break
        const hit = await searchOff(f.jumbo)
        if (hit === undefined) break // geen verbinding of server bezet: volgende keer verder
        store[f.id] = hit ?? { none: true, at: Date.now() }
        setOff({ ...store })
        await setSetting('offPhotos', store)
        await new Promise((r) => setTimeout(r, OFF_SEARCH_INTERVAL_MS))
      }
      if (alive) setRunning(false)
    })()
    return () => { alive = false }
  }, [])

  const value = useMemo<Ctx>(() => {
    const photos: Record<string, ShownPhoto> = {}
    for (const f of FOODS) {
      const o = off[f.id]
      if (o && !('none' in o)) photos[f.id] = { url: o.url, artist: OFF_ARTIST, license: OFF_LICENSE, page: offProductPage(o.code), source: 'off' }
      else if (wiki[f.id]) photos[f.id] = { ...wiki[f.id], source: 'wiki' }
    }
    const done = FOODS.filter((f) => off[f.id]).length
    return { photos, progress: { done, total: FOODS.length, running } }
  }, [off, wiki, running])

  return <PhotoCtx.Provider value={value}>{children}</PhotoCtx.Provider>
}
