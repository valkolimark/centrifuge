import { describe, expect, it } from 'vitest'
import {
  filterStock,
  readFilters,
  inventoryUrl,
  inventorySuggestions,
  noFilters,
  manufacturerKey,
} from '../inventory-filters'
import { brands } from '../site'

const make = brands.find((b) => b.slug === 'krauss-maffei')!
const another = brands.find((b) => b.slug === 'alfa-laval')!
const stock = [
  {
    id: 1,
    title: 'Horizontal peeler',
    model: 'HZ125',
    manufacturerLabel: make.name,
    manufacturer: manufacturerKey(make.name),
    type: 'peeler',
    typeLabel: 'Peeler',
  },
  {
    id: 2,
    title: 'Solid Bowl Decanter',
    model: 'NX-314',
    manufacturerLabel: another.name,
    manufacturer: manufacturerKey(another.name),
    type: 'decanter',
    typeLabel: 'Decanter',
  },
  {
    id: 3,
    title: 'Pusher centrifuge',
    model: 'SZ-21',
    manufacturerLabel: make.name,
    manufacturer: manufacturerKey(make.name.replace('-', ' ')),
    type: 'pusher',
    typeLabel: 'Pusher',
  },
  {
    id: 4,
    title: 'Complete Bobbin Dyeing Plant',
    manufacturerLabel: 'Not specified',
    manufacturer: 'unspecified',
    type: 'other',
    typeLabel: 'Other equipment',
  },
]
describe('Inventory filters', () => {
  it('merges spelling variants and retains unbranded items in stock order', () => {
    const all = filterStock(stock, noFilters)
    expect(all.matches).toEqual(stock)
    expect(all.manufacturers).toHaveLength(3)
    expect(all.manufacturers.find((m) => m.value === make.slug)?.count).toBe(2)
  })
  it('counts options for the opposite filter and requires both selections to match', () => {
    const result = filterStock(stock, {
      ...noFilters,
      manufacturer: make.slug,
      type: 'pusher',
    })
    expect(result.matches.map((m) => m.id)).toEqual([3])
    expect(result.types.map((o) => o.value)).toEqual(['peeler', 'pusher'])
    expect(result.manufacturers.map((o) => o.value)).toEqual([make.slug])
    expect(
      filterStock(stock, { ...noFilters, manufacturer: make.slug, type: 'decanter' })
        .matches,
    ).toHaveLength(0)
  })
  it.each([
    'NX314',
    'nx 314',
    'Nx-314',
    'ALFA LAVAL NX314',
    'alfa nx-3',
    '314 AlfaLaval',
  ])('finds make and model variants for %s', (q) => {
    const result = filterStock(stock, { ...noFilters, q })
    expect(result.matches.map((item) => item.id)).toEqual([2])
    expect(result.manufacturers).toEqual([
      { value: another.slug, label: another.name, count: 1 },
    ])
  })
  it('matches a long model suffix and does not substitute a different number', () => {
    const machines = [{ ...stock[0], model: 'P3400CP ME S-D-C', title: 'P3400 Decanter' }]
    expect(filterStock(machines, { ...noFilters, q: 'P-3400' }).matches).toHaveLength(1)
    expect(filterStock(machines, { ...noFilters, q: 'p3400cp me' }).matches).toHaveLength(
      1,
    )
    expect(filterStock(machines, { ...noFilters, q: 'p3401' }).matches).toHaveLength(0)
  })
  it('keeps both selections visible on zero results and recovers when only text is cleared', () => {
    const selections = { manufacturer: make.slug, type: 'peeler' }
    const none = filterStock(stock, { ...selections, q: 'NX314' })
    expect(none.matches).toHaveLength(0)
    expect(none.manufacturers).toContainEqual({
      value: make.slug,
      label: make.name,
      count: 0,
    })
    expect(none.types).toContainEqual({ value: 'peeler', label: 'Peeler', count: 0 })
    expect(filterStock(stock, { ...selections, q: '' }).matches).toEqual([stock[0]])
    expect(filterStock(stock, { ...selections, q: 'hz 125' }).matches).toEqual([stock[0]])
  })
  it('falls back to listing titles when there is no model', () => {
    expect(filterStock(stock, { ...noFilters, q: 'bobbin' }).matches).toEqual([stock[3]])
  })
  it('preserves campaign parameters and restores filtered links', () => {
    const original =
      'https://centrifuge.com/inventory/?utm_source=parts#inventory-machines'
    const query = { manufacturer: another.slug, type: 'decanter', q: 'NX 314' }
    const filtered = new URL(inventoryUrl(original, query), original)
    expect(readFilters(filtered.search)).toEqual(query)
    expect(new URL(inventoryUrl(filtered.href, noFilters), original).href).toBe(original)
  })
})

describe('Inventory photo suggestions', () => {
  const entries = stock.map((item) => ({
    ...item,
    href: '/inventory/' + item.id + '/',
    image: '/images/inventory/' + item.id + '.webp',
  }))
  it('matches the listing picture and link after all three filters are applied', () => {
    const { matches } = filterStock(entries, {
      manufacturer: another.slug,
      type: 'decanter',
      q: 'NX314',
    })
    expect(inventorySuggestions(matches)).toEqual([
      expect.objectContaining({
        href: entries[1].href,
        image: entries[1].image,
        model: 'NX-314',
      }),
    ])
    const mismatch = filterStock(entries, {
      manufacturer: make.slug,
      type: 'peeler',
      q: 'NX314',
    })
    expect(inventorySuggestions(mismatch.matches)).toEqual([])
  })
  it('limits suggestions to five distinct images without trimming the results', () => {
    const listings = Array.from({ length: 8 }, (_, i) => ({
      ...entries[0],
      href: '/inventory/' + i + '/',
      image: '/' + Math.max(1, i) + '.webp',
    }))
    const previews = inventorySuggestions(listings)
    expect(previews).toHaveLength(5)
    expect(new Set(previews.map((item) => item.image)).size).toBe(5)
    expect(previews[0].href).toBe(listings[0].href)
    expect(listings).toHaveLength(8)
  })
  it('keeps a machine with no photo searchable without substituting another listing', () => {
    const [preview] = inventorySuggestions([{ ...entries[1], image: undefined }])
    expect(preview.image).toBeUndefined()
    expect(preview.href).toBe(entries[1].href)
  })
})
