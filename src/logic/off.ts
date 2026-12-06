/**
 * Productfoto's van Open Food Facts (open database van supermarktproducten, foto's onder CC BY-SA 3.0).
 * We zoeken per product op de Jumbo-naam, met merkfilter 'jumbo'. Zo zie je de echte verpakking uit de winkel.
 * Open Food Facts staat maximaal 10 zoekopdrachten per minuut toe; daarom één per 6,5 seconde.
 */
export interface OffPhoto { url: string; code: string; name: string; source: 'off' }

export const OFF_LICENSE = 'CC BY-SA 3.0'
export const OFF_ARTIST = 'Open Food Facts-bijdragers'
export const OFF_SEARCH_INTERVAL_MS = 6500

interface OffSearchResponse { products?: { code?: string; product_name?: string; brands?: string; image_front_url?: string; image_front_small_url?: string }[] }

/** Zoekterm: de Jumbo-productnaam zonder het woord 'Jumbo'. */
export const offTerm = (jumboName: string) => jumboName.replace(/^jumbo\s+/i, '').replace(/\(.*?\)/g, '').trim()

export function offSearchUrl(term: string): string {
  const p = new URLSearchParams({
    search_terms: term, search_simple: '1', action: 'process', json: '1', page_size: '10',
    tagtype_0: 'brands', tag_contains_0: 'contains', tag_0: 'jumbo',
    fields: 'code,product_name,brands,image_front_url,image_front_small_url',
  })
  return `https://world.openfoodfacts.org/cgi/search.pl?${p}`
}

const words = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9%]+/).filter((w) => w.length > 2)

/** Kies het best passende product met een voorkant-foto: Jumbo-merk en zoveel mogelijk dezelfde woorden. */
export function pickOffProduct(res: OffSearchResponse, term: string): OffPhoto | null {
  const want = new Set(words(term))
  const scored = (res.products ?? [])
    .filter((p) => p.code && (p.image_front_url || p.image_front_small_url))
    .map((p) => {
      const name = words(p.product_name ?? '')
      const overlap = name.filter((w) => want.has(w)).length
      const jumbo = /jumbo/i.test(p.brands ?? '') ? 2 : 0
      return { p, score: overlap * 3 + jumbo }
    })
    .filter((x) => x.score >= 3) // minstens één woord gelijk
    .sort((a, b) => b.score - a.score)
  const best = scored[0]?.p
  if (!best) return null
  // Grotere versie (400 px) als die er is: duidelijker op je scherm
  const url = (best.image_front_url ?? best.image_front_small_url!).replace(/\.(100|200)\.jpg$/, '.400.jpg')
  return { url, code: best.code!, name: best.product_name ?? '', source: 'off' }
}

export const offProductPage = (code: string) => `https://world.openfoodfacts.org/product/${code}`

/**
 * Zoekt één product.
 * - foto gevonden → OffPhoto
 * - niets passends gevonden → null (dan Wikipedia of tekening)
 * - netwerk- of serverfout → undefined (later opnieuw proberen, niet onthouden als 'geen foto')
 */
export async function searchOff(jumboName: string): Promise<OffPhoto | null | undefined> {
  const term = offTerm(jumboName)
  try {
    const r = await fetch(offSearchUrl(term))
    if (!r.ok) return undefined
    return pickOffProduct(await r.json(), term)
  } catch { return undefined }
}
