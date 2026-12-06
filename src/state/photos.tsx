import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { PHOTO_TITLES } from '../data/productPhotos'
import { getSetting, setSetting } from '../db'
import { fetchPhotos, type PhotoMap } from '../logic/photos'

const VERSION = 1
const MAX_AGE = 30 * 86_400_000
interface Cache { version: number; fetchedAt: number; map: PhotoMap }

const Ctx = createContext<PhotoMap>({})
export const usePhotos = () => useContext(Ctx)

/** Laadt de foto's uit de opslag; haalt ze (opnieuw) op als ze ontbreken of ouder zijn dan 30 dagen. */
export function PhotoProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<PhotoMap>({})
  useEffect(() => {
    let alive = true
    ;(async () => {
      const cache = await getSetting<Cache | null>('productPhotos', null)
      if (cache) setMap(cache.map)
      const stale = !cache || cache.version !== VERSION || Date.now() - cache.fetchedAt > MAX_AGE
      if (stale && navigator.onLine) {
        const fresh = await fetchPhotos(PHOTO_TITLES).catch(() => null)
        if (fresh && Object.keys(fresh).length && alive) {
          setMap(fresh)
          await setSetting('productPhotos', { version: VERSION, fetchedAt: Date.now(), map: fresh } satisfies Cache)
        }
      }
    })()
    return () => { alive = false }
  }, [])
  return <Ctx.Provider value={map}>{children}</Ctx.Provider>
}
