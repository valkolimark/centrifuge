import { describe, expect, it } from 'vitest'
import { findMatches, prepareSearch, suggestions, type Entry } from './match'

const idx = prepareSearch([
  {
    title: 'FLSmidth',
    href: '/brands/flsmidth/',
    group: 'Brands',
    keywords: 'Ludowici FLS',
    summary: 'Fine coal · HFC 1300',
    family: 'scroll',
    image: '/images/hfc.webp',
  },
  {
    title: 'FLSmidth',
    href: '/brands/flsmidth/',
    group: 'Brands',
    keywords: 'Ludowici FLS',
    summary: 'VM 1500 · VM 1650 · Vibrating basket',
    family: 'vibratory',
    image: '/images/vm.webp',
  },
  {
    title: 'Disc Stack Centrifuge Repair',
    group: 'Services',
    href: '/services/disc-stack-centrifuge-repair/',
    summary: 'Centrifuge service',
  },
  {
    title: 'GN Solids Control',
    group: 'Brands',
    href: '/brands/gn-solids-control/',
    summary: 'Disc stack · GNSD225',
    family: 'disc-stack',
  },
])
const hits = (q: string) => findMatches(idx, q).results.map((r) => r.href)
describe('Site search', () => {
  it('matches alternate OEM names and deduplicates brand pages', () => {
    expect(hits('Ludowici')).toEqual(['/brands/flsmidth/'])
    expect(hits('FLS')).toEqual(['/brands/flsmidth/'])
  })
  it('chooses the matching machine when a nameplate or family is specified', () => {
    for (const q of ['VM-1650', 'VM1650', 'fls vm 1650', 'ludowici vibrating basket']) {
      expect(hits(q)[0]).toBe('/brands/flsmidth/#family-vibratory')
    }
    expect(hits('GNSD 225')[0]).toBe('/brands/gn-solids-control/#family-disc-stack')
  })
  it('switches the thumbnail when the model changes within a manufacturer', () => {
    const firstImage = (q: string) => suggestions(findMatches(idx, q).results)[0]?.image
    expect(firstImage('FLS VM 1500')).toBe('/images/vm.webp')
    expect(firstImage('FLS HFC1300')).toBe('/images/hfc.webp')
  })

  it('prefers the photographed listing for a make and model over a general OEM guide', () => {
    const listing: Entry = {
      title: 'Alfa Laval NX-314 solid bowl decanter',
      href: '/inventory/nx-314/',
      group: 'Equipment',
      model: 'NX-314',
      summary: 'Solid bowl decanter',
      image: '/nx314.webp',
    }
    const catalog = prepareSearch([
      {
        title: 'Alfa Laval',
        href: '/brands/alfa-laval/',
        group: 'Brands',
        family: 'decanter',
        summary: 'Decanter · NX 314 · Lynx 300',
        image: '/lynx.webp',
      },
      listing,
      { ...listing, href: '/inventory/other-record/' },
      {
        ...listing,
        title: 'Alfa Laval NX 210',
        href: '/inventory/nx210/',
        model: 'NX 210',
        image: '/nx210.webp',
      },
    ])
    for (const query of ['Alfa Laval NX 314', 'Alfa Laval NX-314', 'NX314']) {
      const matches = findMatches(catalog, query).results
      expect(matches).toHaveLength(3)
      const options = suggestions(matches)
      expect(options).toHaveLength(2)
      expect(options[0]).toMatchObject({ image: '/nx314.webp', href: listing.href })
      expect(options[1].href).toBe('/brands/alfa-laval/#family-decanter')
    }
    expect(suggestions(findMatches(catalog, 'alfa laval nx 210').results)[0].image).toBe(
      '/nx210.webp',
    )
    expect(suggestions(findMatches(catalog, 'Alfa Laval').results)[0].group).toBe(
      'Brands',
    )
  })
  it('orders direct service matches ahead of machine family mentions', () => {
    expect(hits('disk stack')[0]).toBe('/services/disc-stack-centrifuge-repair/')
    expect(hits('discstack repairs')).toHaveLength(1)
  })
  it('offers spelling help without guessing model numbers', () => {
    expect(findMatches(idx, 'centrifgue').approximate).toBe(true)
    expect(hits('VM 1651')).toEqual([])
    expect(hits('GN 226')).toEqual([])
  })
  it('matches industry searches in singular and plural forms', () => {
    const industry = prepareSearch([
      { group: 'Industries', title: 'Industries', href: '/industries/', summary: '' },
    ])
    expect(findMatches(industry, 'industry').results[0]?.href).toBe('/industries/')
  })
  it('ignores empty or punctuation-only input', () => {
    expect(hits('')).toEqual([])
    expect(hits('   /-  ')).toEqual([])
  })
})
