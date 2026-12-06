/**
 * Productfoto's ophalen bij Wikipedia/Wikimedia Commons (vanaf de telefoon).
 * Stap 1: per kandidaat-artikel de hoofdfoto (pageimages). Stap 2: licentie en maker bij Commons.
 * Alleen foto's met een vrije licentie worden gebruikt.
 */
export interface Photo { url: string; file: string; artist: string; license: string; page: string }
export type PhotoMap = Record<string, Photo>

interface PageImagesResponse {
  query?: {
    normalized?: { from: string; to: string }[]
    redirects?: { from: string; to: string }[]
    pages?: Record<string, { title: string; missing?: string; pageimage?: string; thumbnail?: { source: string } }>
  }
}
interface ImageInfoResponse {
  query?: {
    normalized?: { from: string; to: string }[]
    pages?: Record<string, { title: string; missing?: string; imageinfo?: { descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] }>
  }
}

export const splitLang = (t: string): [lang: 'nl' | 'en', title: string] => (t.startsWith('en:') ? ['en', t.slice(3)] : ['nl', t])

/** Titel → { thumbnail, bestandsnaam } uit een pageimages-antwoord, met normalisatie en doorverwijzingen. */
export function parsePageImages(res: PageImagesResponse, asked: string[]): Record<string, { thumb: string; file: string }> {
  const q = res.query ?? {}
  const follow = (t: string) => {
    let x = t
    for (const n of q.normalized ?? []) if (n.from === x) x = n.to
    for (const r of q.redirects ?? []) if (r.from === x) x = r.to
    return x
  }
  const byTitle = new Map(Object.values(q.pages ?? {}).map((p) => [p.title, p]))
  const out: Record<string, { thumb: string; file: string }> = {}
  for (const t of asked) {
    const p = byTitle.get(follow(t))
    if (p && !p.missing && p.thumbnail?.source && p.pageimage) out[t] = { thumb: p.thumbnail.source, file: p.pageimage }
  }
  return out
}

export const stripHtml = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

const FREE = /^(cc[ -]?by|cc[ -]?by[ -]?sa|cc0|public domain|pd|gfdl)/i

/** Bestandsnaam → licentie-info, alleen voor vrije licenties. */
export function parseImageInfo(res: ImageInfoResponse): Record<string, { artist: string; license: string; page: string }> {
  const out: Record<string, { artist: string; license: string; page: string }> = {}
  const back = new Map((res.query?.normalized ?? []).map((n) => [n.to, n.from]))
  for (const p of Object.values(res.query?.pages ?? {})) {
    const info = p.imageinfo?.[0]
    const meta = info?.extmetadata
    const license = meta?.LicenseShortName?.value ?? ''
    if (p.missing || !info || !FREE.test(license.trim())) continue
    const file = (back.get(p.title) ?? p.title).replace(/^(File|Bestand):/, '')
    out[file] = {
      artist: stripHtml(meta?.Artist?.value ?? 'onbekend') || 'onbekend',
      license: license.trim(),
      page: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
    }
  }
  return out
}

/** Kies per product de eerste kandidaat met een foto én vrije licentie. */
export function choosePhotos(
  candidates: Record<string, string[]>,
  thumbs: Record<string, { thumb: string; file: string }>,
  licenses: Record<string, { artist: string; license: string; page: string }>,
): PhotoMap {
  const out: PhotoMap = {}
  for (const [id, list] of Object.entries(candidates)) {
    for (const t of list) {
      const th = thumbs[t]
      const lic = th ? (licenses[th.file] ?? licenses[th.file.replace(/_/g, ' ')]) : undefined
      if (th && lic) { out[id] = { url: th.thumb, file: th.file, ...lic }; break }
    }
  }
  return out
}

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

/** Haalt alles op (in de app). Mislukt het, dan blijft de tekening staan. */
export async function fetchPhotos(candidates: Record<string, string[]>, size = 400): Promise<PhotoMap> {
  const all = [...new Set(Object.values(candidates).flat())]
  const thumbs: Record<string, { thumb: string; file: string }> = {}
  for (const lang of ['nl', 'en'] as const) {
    const titles = all.filter((t) => splitLang(t)[0] === lang)
    for (const part of chunk(titles, 40)) {
      const plain = part.map((t) => splitLang(t)[1])
      const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=${size}&titles=${encodeURIComponent(plain.join('|'))}`
      const res = await fetch(url).then((r) => r.json()).catch(() => ({}))
      const found = parsePageImages(res, plain)
      for (const t of part) { const hit = found[splitLang(t)[1]]; if (hit) thumbs[t] = hit }
    }
  }
  const files = [...new Set(Object.values(thumbs).map((t) => t.file))]
  const licenses: Record<string, { artist: string; license: string; page: string }> = {}
  for (const part of chunk(files, 40)) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata|url&titles=${encodeURIComponent(part.map((f) => `File:${f}`).join('|'))}`
    const res = await fetch(url).then((r) => r.json()).catch(() => ({}))
    Object.assign(licenses, parseImageInfo(res))
  }
  return choosePhotos(candidates, thumbs, licenses)
}
