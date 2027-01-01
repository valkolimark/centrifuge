// Render the viewer's initial pose for first paint and for browsers without scripting.
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'
import { spinFrame } from '../src/components/machines/spin.js'
import {
  models,
  decanter,
  getMesh,
  renderer,
} from '../src/components/machines/mechanics.js'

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

async function poster(width, height) {
  const file = await sharp(Buffer.from(pixels.buffer), {
    raw: { width, height, channels: 4 },
  })
    .resize({ width: 520, height: 370, fit: 'inside' })
    .webp({ quality: 74 })
    .toBuffer()
  return 'data:image/webp;base64,' + file.toString('base64')
}

const shots = { tour: await poster(width, height) }
// Use the same framing as the interactive canvas, at its native aspect ratio.
for (const [index, aspect] of [
  [0, 9.28 / 5.36],
  [1, 4.4 / 5.32],
  [3, 9.28 / 5.36],
  [4, 6.77 / 4.66],
  [5, 7.23 / 4.75],
  [6, 7.23 / 4.75],
  [7, 5.38 / 6.9],
]) {
  const w = 1152,
    h = Math.round(w / aspect)
  const surface = { ...canvas, width: w, height: h }
  renderer(surface, getMesh(models[index]))(spinFrame(index, w, h, 0))
  shots[index] = await poster(w, h)
}
await writeFile('src/content/viewer-posters.json', JSON.stringify(shots, null, 2) + '\n')
