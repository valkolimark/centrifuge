import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { getInventoryItem, inventoryPhoto, withOriginalGallery } from '../inventory'
import photos from '@/content/inventory-photos.json'

vi.mock('../payload', () => ({ getPayloadClient: vi.fn() }))

const image = (url: string) => ({ url, alt: '' })

describe('Inventory thumbnails', () => {
  it('prefers the selected gallery shot over an initial nameplate photo', () => {
    const url = inventoryPhoto([
      image('/api/media/file/217611.jpg'),
      image('https://centrifuge.com/api/media/file/217611_3.jpg'),
    ])
    expect(url).toBe(photos['/api/media/file/217611_3.jpg'])
    for (const path of new Set(Object.values(photos))) {
      expect(existsSync(join(process.cwd(), 'public', path)), path).toBe(true)
    }
  })

  it('uses the original eight Sharples photos only for that exact listing with an empty gallery', async () => {
    vi.stubEnv('CW_SNAPSHOT_PREVIEW', '1')
    try {
      const item = await getInventoryItem('sharples-p3400-decanter-centrifuge-s-s')
      expect(item?.archivedGallery).toBe(true)
      expect(item?.images).toHaveLength(8)
      expect(inventoryPhoto(item!.images)).toBe(
        '/images/inventory/sharples-p3400-3130794882.webp',
      )
      for (const image of item!.images) {
        expect(image.alt).toContain('P3400')
        expect(existsSync(join(process.cwd(), 'public', image.url))).toBe(true)
      }
      vi.stubEnv('CW_SNAPSHOT_PREVIEW', '0')
      expect((await getInventoryItem(item!.slug))?.images).toHaveLength(8)
      const current = {...item!,archivedGallery:undefined, images:[image('/api/media/file/current.jpg')]}
      expect(withOriginalGallery(current)).toBe(current)
      for(const change of [{id:'55'},{slug:'different'},{model:'P-3400'},{availability:'sold'}]){
        const other = {...current,images:[],...change}
        expect(withOriginalGallery(other)).toBe(other)
      }
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('supports new CMS listings without guessing a machine from a filename', () => {
    const remote = 'https://example.public.blob.vercel-storage.com/new.webp'
    expect(inventoryPhoto([image('/api/media/file/new.jpg')])).toBe(
      '/api/media/file/new.jpg',
    )
    expect(inventoryPhoto([image(remote)])).toBe(remote)
    expect(
      inventoryPhoto([image('https://example.org/api/media/file/217611_3.jpg')]),
    ).toBeUndefined()
    expect(inventoryPhoto([])).toBeUndefined()
  })
})
