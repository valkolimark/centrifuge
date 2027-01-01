import { brands } from './site'
import redirects from './redirects-data.json'

// The redirect map already records the destination for old combined brand names.
// Only rewrite known OEMs, leaving unrelated, external or deeper paths alone.
const legacy = redirects as Record<string, string>
const destinations = new Map(
  brands.map(({ slug }) => {
    const target = legacy['/' + slug]
    return [slug, /^\/brands\/[a-z0-9-]+\/$/.test(target) ? target : `/brands/${slug}/`]
  }),
)

export const brandDirectory = brands
  .filter(({ slug }) => destinations.get(slug) === `/brands/${slug}/`)
  .map(({ name, slug }) => ({ name, slug }))
  .sort((a, b) => a.name.localeCompare(b.name))

export function brandHref(href: string) {
  const match = /^\/(?:oem|brands)\/([a-z0-9-]+)\/?([?#].*)?$/i.exec(href)
  if (!match) return href
  const destination = destinations.get(match[1].toLowerCase())
  return destination ? destination + (match[2] || '') : href
}

// Inventory is free text. Use explicit nameplate equivalents, never partial matches.
const brandKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
const nameplates = new Map(brandDirectory.map((b) => [brandKey(b.name), b.slug]))
for (const [slug, labels] of Object.entries({
  'atm-delaval': ['ATM', 'AT&M/DeLaval'],
  'rousselet-robatel': ['Robatel'],
  'dorr-oliver-merco': ['Dorr-Oliver'],
  tolhurst: ['Ametek Tolhurst'],
  westfalia: ['Westfalia'],
  aldec: ['ALDEC'],
}))
  for (const label of labels) nameplates.set(brandKey(label), slug)

export function inventoryBrandSlug(name?: string) {
  return name ? nameplates.get(brandKey(name)) : undefined
}
