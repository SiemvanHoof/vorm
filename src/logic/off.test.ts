import { describe, expect, it } from 'vitest'
import { offSearchUrl, offTerm, pickOffProduct } from './off'

describe('Open Food Facts', () => {
  it('zoekterm zonder Jumbo en zonder haakjes', () => {
    expect(offTerm('Jumbo Magere Kwark Naturel')).toBe('Magere Kwark Naturel')
    expect(offTerm('Jumbo Blauwe Bessen (diepvries)')).toBe('Blauwe Bessen')
  })
  it('zoekt met merkfilter jumbo', () => {
    const u = offSearchUrl('Magere Kwark')
    expect(u).toContain('tag_0=jumbo')
    expect(u).toContain('search_terms=Magere+Kwark')
  })
  it('kiest het Jumbo-product met de meeste gelijke woorden en een foto', () => {
    const res = {
      products: [
        { code: '1', product_name: 'Volle yoghurt', brands: 'Jumbo', image_front_url: 'https://images.openfoodfacts.org/a.400.jpg' },
        { code: '2', product_name: 'Magere kwark naturel', brands: 'Jumbo', image_front_small_url: 'https://images.openfoodfacts.org/b.200.jpg' },
        { code: '3', product_name: 'Magere kwark', brands: 'Jumbo' }, // geen foto
      ],
    }
    expect(pickOffProduct(res, 'Magere Kwark Naturel')).toEqual({ url: 'https://images.openfoodfacts.org/b.400.jpg', code: '2', name: 'Magere kwark naturel', source: 'off' })
  })
  it('geen enkel woord gelijk → geen foto (dan Wikipedia of tekening)', () => {
    expect(pickOffProduct({ products: [{ code: '9', product_name: 'Chocoladepasta', brands: 'Jumbo', image_front_url: 'x.400.jpg' }] }, 'Magere Kwark')).toBeNull()
  })
  it('leeg antwoord → null', () => {
    expect(pickOffProduct({}, 'Broccoli')).toBeNull()
  })
})

describe('searchOff bij fouten', () => {
  it('netwerkfout → undefined (opnieuw proberen), niets gevonden → null', async () => {
    const { searchOff } = await import('./off')
    const orig = globalThis.fetch
    globalThis.fetch = (() => Promise.reject(new Error('offline'))) as typeof fetch
    expect(await searchOff('Jumbo Broccoli')).toBeUndefined()
    globalThis.fetch = (() => Promise.resolve(new Response('{}', { status: 503 }))) as typeof fetch
    expect(await searchOff('Jumbo Broccoli')).toBeUndefined()
    globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify({ products: [] })))) as typeof fetch
    expect(await searchOff('Jumbo Broccoli')).toBeNull()
    globalThis.fetch = orig
  })
})
