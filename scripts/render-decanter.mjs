// Render the viewer's initial pose for first paint and for browsers without scripting.
import sharp from 'sharp'
import { decanter, getMesh, renderer } from '../src/components/machines/mechanics.js'

const width = 1800,
  height = 1200
let pixels
const canvas = {
  width,
  height,
  getContext: (type) =>
    type === '2d'
      ? {
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
          putImageData: (layer) => {
            pixels = layer.data
          },
        }
      : null,
}
const parts = new Float32Array(decanter.stations.length * 4)
decanter.stations.forEach((_, i) => parts.set([1.48, 0, 1, 0], i * 4))
renderer(
  canvas,
  getMesh(decanter),
)({
  w: width,
  h: height,
  x: width * 0.425,
  y: height * 0.57,
  d: 13,
  scale: width * 0.18,
  view: [Math.sin(0.85), Math.cos(0.85), Math.sin(0.39), Math.cos(0.39)],
  parts,
})
await sharp(Buffer.from(pixels.buffer), { raw: { width, height, channels: 4 } })
  .resize(660)
  .webp({ quality: 77 })
  .toFile('public/images/decanter-3d/first-frame.webp')
