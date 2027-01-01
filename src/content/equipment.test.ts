import { usedShowcases, industryShowcases } from './catalog'
import { USED_CATEGORIES } from './used-centrifuges'
import { INDUSTRIES } from '@/lib/stubs'
import { serviceSummaries } from './service-summaries'
import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import baseline from '@data/search-baseline.json'
import { EQUIPMENT_OPTIONS } from '@/lib/forms/config'
import { brands, brandBySlug } from '@/lib/site'
import { brandDirectory } from '@/lib/brand-paths'
import {
  categories,
  servicePhotos,
  viewerChoice,
  photo,
  type PhotoKey,
} from './equipment'
import { profiles } from './oem-equipment'
import { profileDescription, profileTitle, equipmentFaqs } from './oem-guidance'
import { slideNames } from '@/components/machines/names'

function checkPhotos(route: string, keys: PhotoKey[], lab = false) {
  const images = keys.map(photo)
  expect(new Set(keys).size, route).toBe(keys.length)
  if (lab) {
    expect(
      images.every((i) =>
        i.source === 'Laboratory reference'
          ? 'credit' in i
          : i.source === 'OEM reference' && 'reference' in i && 'sourceUrl' in i,
      ),
      route,
    ).toBe(true)
  } else
    expect([...new Set(images.map((i) => i.source))], route).toEqual(
      expect.arrayContaining(['WordPress', 'Shop archive', 'OEM archive']),
    )
  for (const img of images) {
    expect(img.alt.length, route).toBeGreaterThan(16)
    expect(img.caption.length, route).toBeGreaterThan(3)
    expect(img.width > 0 && img.height > 0 && existsSync('public' + img.src), route).toBe(
      true,
    )
  }
}
describe('Equipment profiles', () => {
  it('maps each canonical manufacturer and service once, excluding merged aliases', () => {
    expect(Object.keys(profiles).sort()).toEqual(brandDirectory.map((b) => b.slug).sort())
    expect(
      Object.keys(servicePhotos)
        .map((s) => '/services/' + s + '/')
        .sort(),
    ).toEqual(baseline.filter((s) => /^\/services\/[\w-]+\/$/.test(s)).sort())
  })
  it('connects each added guide to other canonical pages and an appropriate machine type', () => {
    const additions = brands.filter((b) => b.guide)
    expect(additions).toHaveLength(42)
    for (const brand of additions) {
      const p = profiles[brand.slug]
      expect(brand.related?.length).toBeGreaterThanOrEqual(2)
      for (const target of brand.related ?? [])
        expect(profiles[target], target).toBeDefined()
      if (brand.guide === 'laboratory') {
        expect(p.equipment.map((m) => m.kind)).toEqual(['lab'])
        expect(viewerChoice(p.equipment[0]).inside).toBeNull()
      }
    }
    expect(profiles.pieralisi.equipment.map((m) => m.kind)).toEqual([
      'decanter',
      'disc-stack',
    ])
    expect(profiles.flsmidth.equipment.map((m) => m.kind)).toContain('vibratory')
    expect(profiles['nov-brandt'].equipment[0].image).toBe('brandt-hs3400')
    expect(profiles['mi-swaco'].equipment[0].image).toBe('swaco-414')
    expect(profiles['comi-condor'].equipment.map((m) => m.kind)).toEqual([
      'basket',
      'peeler',
      'inverting',
    ])
  })
  it('keeps the identified archive photos with the correct manufacturer and design', () => {
    const photosByBrand: Record<string, string[]> = {
      'baker-perkins': ['baker-perkins-pusher', 'baker-perkins-pod'],
      'bp-littleford': ['bp-pod-d36'],
      'comi-condor': ['comi-horizontal-peeler', 'comi-ht-gmp'],
      'decanter-machine': ['dmi-1860'],
      elgin: ['elgin-1967-hd'],
      flsmidth: ['dmi-fls-1860'],
      pennwalt: ['pennwalt-p3400', 'pennwalt-as26'],
      pieralisi: ['pieralisi-m3'],
      trucent: ['centrasep-cs2006'],
    }
    for (const [slug, keys] of Object.entries(photosByBrand)) {
      const matched = profiles[slug].equipment.filter((m) => m.context === 'archive')
      expect(
        matched.map((m) => m.image),
        slug,
      ).toEqual(expect.arrayContaining(keys))
      for (const { image } of matched) {
        const item = photo(image)
        if (item.source.endsWith(' reference')) expect(item).toHaveProperty('reference')
      }
    }
  })
  it('credits first-party references and distinguishes full machines from interior views', () => {
    for (const p of Object.values(profiles)) {
      for (const machine of p.equipment) {
        const image = photo(machine.image)
        if (image.source !== 'OEM reference') continue
        if (!('sourceUrl' in image))
          throw new Error('Missing OEM link for ' + machine.image)
        expect(image.reference).toBeTruthy()
        expect(new URL(image.sourceUrl).protocol).toBe('https:')
        expect(machine.context).toBe('archive')
      }
    }
    expect(profiles.flsmidth.equipment[2].detailImage).toBe('fls-vm-basket')
    for (const slug of ['cmi', 'elgin']) {
      expect(profiles[slug].equipment.find((i) => i.kind === 'vibratory')?.image).toBe(
        'cmi-hvc',
      )
    }
    for (const [slug, images] of Object.entries({
      'gn-solids-control': ['gn-gnlw363', 'gn-gnsd225'],
      haus: ['haus-dde-decanters', 'haus-maxcream-30t'],
      'polat-makina': ['polat-olive-decanter', 'polat-oil-separator'],
      flsmidth: ['dmi-fls-1860', 'fls-hfc1300', 'fls-vm-exterior'],
    })) {
      expect(profiles[slug].equipment.map((m) => m.image)).toEqual(images)
    }
  })
  it('labels a shared CMI base as a component in each screen scroll guide', () => {
    for (const slug of ['cmi', 'elgin']) {
      const m = profiles[slug].equipment.find((item) => item.kind === 'scroll')!
      expect(m.image).toBe('cmi-ebr-base')
      expect(viewerChoice(m).image.caption).toBe('Component only · CMI EBR 42B base')
    }
  })
  it('offers an editable quote option for each equipment family', () => {
    const available = EQUIPMENT_OPTIONS.map((option) => option.value)
    expect(available).toEqual(
      expect.arrayContaining([...Object.keys(categories), 'other']),
    )
  })
  it('keeps dissimilar product lines separate', () => {
    const types = (slug: string) => profiles[slug].equipment.map((item) => item.kind)
    expect(types('alfa-laval')).toEqual(['decanter', 'disc-stack'])
    expect(types('broadbent')).toEqual(['decanter', 'basket'])
    expect(types('andritz')).toEqual(
      expect.arrayContaining(['decanter', 'basket', 'pusher', 'peeler', 'disc-stack']),
    )
    expect(types('heinkel')).toContain('inverting')
    expect(types('centrisys')).toEqual(['decanter'])
    expect(
      viewerChoice(profiles.andritz.equipment.find((x) => x.kind === 'basket')!).inside,
    ).toBe('vertical-basket')
    expect(types('western-states')).toEqual(['basket'])
    expect(types('carr')).toEqual(['tubular'])
  })
  it('uses distinct family photos, valid service links and the correct interactive assembly', () => {
    for (const [slug, profile] of Object.entries(profiles)) {
      const items = profile.equipment
      expect(new Set(items.map((i) => i.kind)).size, slug).toBe(items.length)
      for (const item of items) {
        const { inside, spin, service } = viewerChoice(item)
        expect(baseline, slug).toContain(service)
        if (item.threePhase) expect(item.kind).toBe('decanter')
        if (spin != null) expect(inside).toBe(slideNames[spin])
        else expect(inside).toBeNull()
      }
    }
  })
  it('checks all three industrial archives and the credited laboratory references', () => {
    for (const [slug, p] of Object.entries(profiles))
      checkPhotos(
        slug,
        [
          ...p.equipment.flatMap((i) =>
            i.detailImage ? [i.image, i.detailImage] : [i.image],
          ),
          ...p.gallery,
        ],
        p.equipment[0].kind === 'lab',
      )
    for (const [slug, images] of Object.entries(servicePhotos)) checkPhotos(slug, images)
  })
  it('distinguishes the package supplier from the separator manufacturer', () => {
    const b = brandBySlug('industrial-fluid-systems')!
    expect(b.guide).toBe('system')
    const p = profiles[b.slug]
    expect(profileDescription(b.name, p, b.guide)).toContain('skid')
    expect(equipmentFaqs(b.name, p, b.guide)[0].answer).toContain('separate plate')
  })
  it('keeps answers unique and metadata concise', () => {
    for (const { slug, name } of brandDirectory) {
      const title = profileTitle(name, profiles[slug], brandBySlug(slug)?.guide)
      expect(title.startsWith(name), slug).toBe(true)
      expect(title.length, slug).toBeLessThanOrEqual(60)
      expect(title, slug).not.toMatch(/centrifuge centrifuge/i)
    }
    const descriptions = brandDirectory.map(({ slug, name }) =>
      profileDescription(name, profiles[slug], brandBySlug(slug)?.guide),
    )
    expect(new Set(descriptions).size).toBe(brandDirectory.length)
    for (const d of descriptions) expect(d.length, d).toBeLessThanOrEqual(155)
    const answers = Object.values(profiles).map((p) => p.introduction)
    expect(new Set(answers).size).toBe(brandDirectory.length)
    for (const a of answers) {
      expect(a.split(/\s+/).length, a).toBeGreaterThanOrEqual(40)
      expect(a.split(/\s+/).length, a).toBeLessThanOrEqual(60)
    }
  })
})

it('pairs service gallery photos with useful and distinct card summaries', () => {
  const summaries = Object.keys(servicePhotos).map((slug) => serviceSummaries[slug])
  expect(new Set(summaries).size).toBe(summaries.length)
  for (const copy of summaries) {
    expect(copy.length).toBeGreaterThan(45)
    expect(copy.length).toBeLessThanOrEqual(120)
  }
})

it('connects each equipment and industry page to the local viewer and photos', () => {
  for (const { slug } of INDUSTRIES) {
    const entry = industryShowcases[slug]
    expect(slideNames, slug).toContain(entry.model)
    expect(existsSync('public' + photo(entry.image).src)).toBe(true)
  }
  for (const { slug } of USED_CATEGORIES) {
    const entry = usedShowcases[slug]
    expect(slideNames, slug).toContain(entry.model)
    if (entry.alternate) expect(slideNames, slug).toContain(entry.alternate)
    expect(existsSync('public' + photo(entry.image).src)).toBe(true)
    checkPhotos(slug, entry.gallery)
  }
})
