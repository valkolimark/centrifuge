import { describe, it, expect } from 'vitest'
import { basket, basketCycle, getMesh, models, verticalBasket } from './mechanics'
import { machines, slideNames, typeSymbols } from './names'

describe('equipment gallery', () => {
  it('pairs each of the eight tours with an icon, caption and route', () => {
    expect(new Set(slideNames).size).toBe(8)
    for (const values of [models, machines, typeSymbols])
      expect(values).toHaveLength(slideNames.length)
    expect(models[slideNames.indexOf('vertical-basket')]).toBe(verticalBasket)
    expect(models[slideNames.indexOf('basket')]).toBe(basket)
  })
  for (const m of models) {
    it(m.title + ' has drawable geometry and valid markers', () => {
      const { vertices, indices } = getMesh(m)
      expect(m.stations.length).toBeLessThanOrEqual(40)
      expect(vertices.length % 9).toBe(0)
      expect(vertices.every(Number.isFinite)).toBe(true)
      expect(indices.length).toBeGreaterThan(0)
      expect(indices.length % 3).toBe(0)
      expect(indices.every((i: number) => i < vertices.length / 9)).toBe(true)
      // A labelled group can contain several moving stations (e.g. the disc stack).
      for (const [station, ...xyz] of m.markers) {
        expect(station).toBeGreaterThanOrEqual(0)
        expect(station).toBeLessThan(m.stations.length)
        expect(xyz).toHaveLength(3)
        expect(xyz.every(Number.isFinite)).toBe(true)
      }
    })
  }
  it('rotates the filter basket around a stationary feed pipe', () => {
    const start = basketCycle(390, 330, 0)
    const running = basketCycle(390, 330, 0.25)
    expect(running.parts.slice(0, 4)).toEqual(start.parts.slice(0, 4))
    expect(running.parts.slice(12, 16)).not.toEqual(start.parts.slice(12, 16))
    expect(running.parts).toHaveLength(4 * basket.stations.length)
  })
})

it('keeps the curb fixed while the vertical spindle, cloth and basket rotate together', () => {
  const start = verticalBasket.motionFrame(640, 440, 0)
  const moving = verticalBasket.motionFrame(640, 440, 0.125)
  for (let i = 0; i < 8; i++) {
    const v = moving.parts.slice(i * 4, i * 4 + 4)
    if ([3, 4, 5].includes(i)) {
      expect(v[1]).toBeCloseTo(1)
      expect(v[2]).toBeCloseTo(0)
    } else expect(v).toEqual(start.parts.slice(i * 4, i * 4 + 4))
  }
})
