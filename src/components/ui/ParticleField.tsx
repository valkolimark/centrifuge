'use client'

import { useEffect, useRef } from 'react'

// A small field behind the engineering drawings. Drift briefly on entry, then wake only on pointer movement.
export function ParticleField({
  light = false,
  large = false,
}: {
  light?: boolean
  large?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const panel = canvas?.parentElement?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !panel || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reach = large ? 9500 : 4900
    let width = 0,
      height = 0
    let visible = false,
      frame = 0,
      started = 0,
      last = 0
    let pointer: { x: number; y: number } | undefined
    const points = Array.from({ length: large ? 260 : 170 }, () => ({
      u: Math.random(),
      v: Math.random(),
      depth: Math.random(),
      phase: Math.random() * Math.PI * 2,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
    }))

    const draw = (now: number) => {
      frame = 0
      if (!visible || !width || !height) return
      const elapsed = Math.min(1, (now - started) / 4600)
      const progress = reduced.matches ? 0 : 1 - (1 - elapsed) ** 2
      const ease = reduced.matches ? 1 : 1 - Math.exp(-Math.max(1, now - last) / 110)
      last = now
      const count = Math.min(points.length, Math.round((width * height) / 1850))
      ctx.clearRect(0, 0, width, height)
      let moving = !reduced.matches && elapsed < 1
      for (let i = 0; i < count; i++) {
        const p = points[i]
        const x =
          p.u * (width + 60) - 30 + 21 * p.depth * Math.sin(p.phase + progress * 2.5)
        const y = p.v * (height + 36) - 18 - 18 * p.depth * progress
        const rx = pointer ? x - pointer.x : 0
        const ry = pointer ? y - pointer.y : 0
        const pull = reduced.matches
          ? 0
          : Math.max(0, 1 - Math.hypot(rx, ry) / 145) ** 2 * (0.45 + p.depth)
        p.dx += (rx * pull - p.dx) * ease
        p.dy += (ry * pull - p.dy) * ease
        if (Math.abs(rx * pull - p.dx) + Math.abs(ry * pull - p.dy) > 0.1) moving = true
        p.x = x + p.dx
        p.y = y + p.dy

        if (p.depth > 0.38) {
          ctx.strokeStyle = light ? '#1876a5' : '#69dfff'
          ctx.lineWidth = 0.8
          for (let j = 0; j < i; j++) {
            const q = points[j]
            const dist = (p.x - q.x) ** 2 + (p.y - q.y) ** 2
            if (dist > reach || q.depth < 0.38) continue
            ctx.globalAlpha = 0.34 * (1 - dist / reach)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
        }
        if (p.depth > 0.88) {
          ctx.globalAlpha = 0.16
          ctx.fillStyle = '#32caff'
          ctx.beginPath()
          ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 0.36 + p.depth * 0.62
        ctx.fillStyle = light ? '#006999' : p.depth > 0.88 ? '#d3f7ff' : '#5cd9ff'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 0.55 + p.depth ** 2 * 1.32, 0, Math.PI * 2)
        ctx.fill()
      }
      if (moving) frame = requestAnimationFrame(draw)
    }

    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(draw)
    }
    const measure = () => {
      if (!visible) return
      const scale = Math.min(
        devicePixelRatio,
        1.75,
        2100 / Math.max(1, canvas.clientWidth),
      )
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      schedule()
    }
    const resize = new ResizeObserver(measure)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        started = last = performance.now()
        measure()
      } else {
        pointer = undefined
        canvas.width = canvas.height = 1
        cancelAnimationFrame(frame)
        frame = 0
      }
    })
    const move = (e: PointerEvent) => {
      if (!visible || reduced.matches || e.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top }
      schedule()
    }
    const clear = () => {
      pointer = undefined
      schedule()
    }
    panel.addEventListener('pointermove', move)
    panel.addEventListener('pointerleave', clear)
    reduced.addEventListener('change', clear)
    resize.observe(canvas)
    intersection.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      panel.removeEventListener('pointermove', move)
      panel.removeEventListener('pointerleave', clear)
      reduced.removeEventListener('change', clear)
    }
  }, [large, light])
  return <canvas ref={ref} className="cw-particles" aria-hidden="true" />
}
