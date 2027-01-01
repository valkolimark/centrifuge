// Package small above-the-fold images at their native resolution. The browser
// can use the original WebP if it lacks AVIF. No CMS media or originals change.
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const sources = [
  ['/images/shop/sanborn-basket.webp', 42],
  ['/images/inventory/sharples-p3400-3130794882.webp', 55],
]
const previews = {}
for (const [src, quality] of sources) {
  const encoded = await sharp('public' + src)
    .avif({ quality, effort: 7 })
    .toBuffer()
  if (encoded.byteLength > 30 * 1024) throw new Error('Preview is too large for ' + src)
  previews[src] = 'data:image/avif;base64,' + encoded.toString('base64')
}
await writeFile(
  'src/content/stock-previews.json',
  JSON.stringify(previews, null, 2) + '\n',
)
