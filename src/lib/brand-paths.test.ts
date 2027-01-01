import { describe, it, expect } from 'vitest'
import { brands } from './site'
import { brandDirectory, brandHref, inventoryBrandSlug } from './brand-paths'
import baseline from '@data/search-baseline.json'

describe('OEM routes', () => {
  it('exposes every published brand once in the directory', () => {
    const pages = baseline.filter((s) => /^\/brands\/[\w-]+\/$/.test(s))
    expect(brandDirectory.map(({ slug }) => '/brands/' + slug + '/').sort()).toEqual(
      [
        ...pages,
        ...brands.filter((b) => b.guide).map((b) => '/brands/' + b.slug + '/'),
      ].sort(),
    )
  })
  it('rewrites known links in one step and preserves queries and fragments', () => {
    expect(brandHref('/oem/andritz/')).toBe('/brands/andritz/')
    expect(brandHref('/oem/alfa-laval-sharples/?ref=page#models')).toBe(
      '/brands/alfa-laval/?ref=page#models',
    )
    expect(brandHref('/brands/bird-andritz/')).toBe('/brands/bird/')
    expect(brandHref('/brands/ketema-tolhurst/')).toBe('/brands/tolhurst/')
  })
  it('links known machine nameplates, without guessing at partial matches', () => {
    for (const { name, slug } of brandDirectory)
      expect(inventoryBrandSlug(name)).toBe(slug)
    expect(inventoryBrandSlug('Robatel')).toBe('rousselet-robatel')
    expect(inventoryBrandSlug('AT&M/DeLaval')).toBe('atm-delaval')
    expect(inventoryBrandSlug('ATM')).toBe('atm-delaval')
    expect(inventoryBrandSlug('Krauss Maffei')).toBe('krauss-maffei')
    expect(inventoryBrandSlug('Ametek Tolhurst')).toBe('tolhurst')
    expect(inventoryBrandSlug('Alfa')).toBeUndefined()
    expect(inventoryBrandSlug('')).toBeUndefined()
  })
  it('leaves unrelated URLs alone', () => {
    for (const path of [
      '/oem/unknown/',
      '/oem/andritz/detail/',
      'https://example.com/oem/bird/',
    ]) {
      expect(brandHref(path)).toBe(path)
    }
  })
})
