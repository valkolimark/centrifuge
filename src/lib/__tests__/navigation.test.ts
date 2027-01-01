import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'
import { USED_CATEGORIES } from '@/content/used-centrifuges'
import { navigation, type NavItem } from '../site'

function links(item: NavItem) {
  return item.type === 'dropdown'
    ? item.items
    : (item.groups?.flatMap((group) => group.items) ?? [])
}

describe('Shared header navigation', () => {
  it('uses distinct section IDs for menu controls and real local photographs', () => {
    const ids = navigation.header.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const item of navigation.header) {
      for (const { picture } of [item.overview, ...links(item)]) {
        if (picture)
          expect(
            existsSync(join(process.cwd(), 'public/images/shop', picture + '.webp')),
            picture,
          ).toBe(true)
      }
    }
  })
  it('links directly to inventory and provides a photo for each used equipment category', () => {
    const equipment = navigation.header.find((item) => item.id === 'equipment')!
    expect(equipment.overview.href).toBe('/inventory/')
    expect(navigation.secondary.map((link) => link.href)).toContain(
      equipment.overview.href,
    )
    for (const { slug } of USED_CATEGORIES) {
      const href = '/used-centrifuges/' + slug + '/'
      expect(
        links(equipment).find((link) => link.href === href)?.picture,
        href,
      ).toBeTruthy()
    }
  })
})
