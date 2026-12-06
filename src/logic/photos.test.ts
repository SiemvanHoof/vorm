import { describe, expect, it } from 'vitest'
import { FOODS } from '../data/foods'
import { PHOTO_TITLES } from '../data/productPhotos'
import { choosePhotos, parseImageInfo, parsePageImages, splitLang, stripHtml } from './photos'

describe('productfoto-koppeling', () => {
  it('elk product heeft minstens één kandidaat-artikel', () => {
    expect(FOODS.filter((f) => !PHOTO_TITLES[f.id]?.length).map((f) => f.id)).toEqual([])
  })
  it('taal uit de titel', () => {
    expect(splitLang('en:Tofu')).toEqual(['en', 'Tofu'])
    expect(splitLang('Kwark')).toEqual(['nl', 'Kwark'])
  })
})

describe('Wikipedia-antwoorden verwerken', () => {
  it('volgt normalisatie en doorverwijzingen', () => {
    const res = {
      query: {
        normalized: [{ from: 'tofoe', to: 'Tofoe' }],
        redirects: [{ from: 'Tofoe', to: 'Tofu' }],
        pages: {
          '1': { title: 'Tofu', pageimage: 'Tofu_block.jpg', thumbnail: { source: 'https://upload.wikimedia.org/tofu.jpg' } },
          '-1': { title: 'Bestaatniet', missing: '' },
        },
      },
    }
    expect(parsePageImages(res, ['tofoe', 'Bestaatniet'])).toEqual({ tofoe: { thumb: 'https://upload.wikimedia.org/tofu.jpg', file: 'Tofu_block.jpg' } })
  })
  it('alleen vrije licenties, maker zonder HTML', () => {
    const res = {
      query: {
        normalized: [{ from: 'File:Tofu_block.jpg', to: 'File:Tofu block.jpg' }],
        pages: {
          '1': { title: 'File:Tofu block.jpg', imageinfo: [{ descriptionurl: 'https://commons.wikimedia.org/wiki/File:Tofu_block.jpg', extmetadata: { LicenseShortName: { value: 'CC BY-SA 4.0' }, Artist: { value: '<a href="x">Jan Jansen</a>' } } }] },
          '2': { title: 'File:Logo.png', imageinfo: [{ extmetadata: { LicenseShortName: { value: 'Fair use' } } }] },
        },
      },
    }
    const out = parseImageInfo(res)
    expect(out['Tofu_block.jpg']).toEqual({ artist: 'Jan Jansen', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Tofu_block.jpg' })
    expect(Object.keys(out)).toHaveLength(1)
  })
  it('kiest de eerste kandidaat met foto én licentie', () => {
    const photos = choosePhotos(
      { tofu: ['Tofoe', 'en:Tofu'], kwark: ['Kwark'] },
      { 'en:Tofu': { thumb: 'u', file: 'T.jpg' }, Kwark: { thumb: 'k', file: 'K.jpg' } },
      { 'T.jpg': { artist: 'A', license: 'CC0', page: 'p' } },
    )
    expect(photos.tofu.url).toBe('u')
    expect(photos.kwark).toBeUndefined() // geen vrije licentie bekend → tekening
  })
  it('stripHtml', () => {
    expect(stripHtml('<span>Foto  van <b>Piet</b></span>')).toBe('Foto van Piet')
  })
})
