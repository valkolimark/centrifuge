export { prepare } from './prepare.js'
import {
  models,
  getMesh,
  renderer,
  decanter,
  threePhase,
  separator,
  verticalBasket,
  pusher,
  peeler,
  box,
} from './mechanics.js'
export function spinFrame(index, w, h, brandSpin) {
  const m = models[index]
  const a = (brandSpin * Math.PI) / 180
  const upright = m === separator || m === verticalBasket
  const pitch = upright
    ? 0.31 + Math.sin(a) * 0.24
    : (m === peeler ? 0.861 : m === pusher ? 0.728 : 0.61) + a
  const roll = upright ? -Math.PI / 2 : m === peeler ? 0.147 : 0.284
  const parts = new Float32Array(4 * m.stations.length)
  for (let k = 0; k < m.stations.length; k++)
    parts.set([0, upright ? Math.sin(a) : 0, upright ? Math.cos(a) : 1, 0], 4 * k)
  const wide = m === decanter || m === threePhase
  const scale =
    m === verticalBasket
      ? Math.min(w / 5.38, h / 6.9)
      : wide
        ? Math.min(w / 9.28, h / 5.36)
        : upright
          ? Math.min(w / 4.4, h / 5.32)
          : m === peeler
            ? Math.min(w / 6.77, h / 4.66)
            : Math.min(w / 7.23, h / 4.75)
  const frame = {
    w,
    h,
    d: 24,
    x: w * 0.51,
    y: h * (m === verticalBasket ? 0.519 : 0.496),
    scale,
    view: [Math.sin(pitch), Math.cos(pitch), Math.sin(roll), Math.cos(roll)],
    parts,
  }
  return frame
}

export function mountSpin(brandCanvas, index, turner) {
  let brandDraw,
    brandSpin = 0,
    request = 0,
    drag
  function paintBrand() {
    const w = brandCanvas.clientWidth,
      h = brandCanvas.clientHeight
    if (!w || !h) return
    const m = models[index],
      data = getMesh(m)
    box(brandCanvas, w, h)
    if (!brandDraw) brandDraw = renderer(brandCanvas, data)
    const frame = spinFrame(index, w, h, brandSpin)
    frame.mesh = data
    brandDraw(frame)
  }

  function turn(angle) {
    brandSpin = ((angle % 360) + 360) % 360
    turner.value = String(brandSpin)
    if (!request)
      request = requestAnimationFrame(() => {
        request = 0
        paintBrand()
      })
  }
  turner.oninput = () => turn(Number(turner.value))
  brandCanvas.onpointerdown = (e) => {
    drag = [e.clientX, brandSpin]
    brandCanvas.setPointerCapture(e.pointerId)
  }
  brandCanvas.onpointermove = (e) => {
    if (drag) turn(drag[1] + (e.clientX - drag[0]) * 0.73)
  }
  brandCanvas.onlostpointercapture = () => (drag = null)
  const resize = new ResizeObserver(() => turn(brandSpin))
  resize.observe(brandCanvas)
  turner.value = '0'
  paintBrand()
  return () => {
    resize.disconnect()
    cancelAnimationFrame(request)
    brandCanvas.onpointerdown =
      brandCanvas.onpointermove =
      brandCanvas.onlostpointercapture =
      turner.oninput =
        null
  }
}
