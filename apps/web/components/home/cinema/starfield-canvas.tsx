'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Deterministic starry particle field behind the scroll-pinned manifesto.
 * Parallax drifts gently with scroll progress; sleeps offscreen and draws one
 * static frame under prefers-reduced-motion.
 */
import { type RefObject, useEffect, useRef } from 'react'

interface Star {
  x: number
  y: number
  r: number
  depth: number
  alpha: number
  phase: number
  violet: boolean
}

function buildStars(count: number): Star[] {
  let seed = 90210
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  const stars: Star[] = []
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: rand(),
      y: rand(),
      r: 0.65 + rand() * 1.15,
      depth: 22 + rand() * 75,
      alpha: 0.28 + rand() * 0.62,
      phase: rand() * Math.PI * 2,
      violet: i % 5 === 0,
    })
  }
  return stars
}

const STARS = buildStars(84)

export function StarfieldCanvas({ progressRef }: { progressRef: RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let elapsed = 0
    let w = 0
    let h = 0

    const fit = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return false
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const targetW = Math.round(rect.width * dpr)
      const targetH = Math.round(rect.height * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      w = rect.width
      h = rect.height
      return true
    }

    const draw = (dt: number) => {
      if (!fit()) return
      elapsed += dt
      const shift = progressRef.current
      ctx.clearRect(0, 0, w, h)
      for (const s of STARS) {
        const px = s.x * w
        const py = (((s.y * h - shift * s.depth) % h) + h) % h
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 1.4 + s.phase)
        const a = (s.alpha * twinkle).toFixed(3)
        ctx.fillStyle = s.violet ? `rgba(196,181,253,${a})` : `rgba(255,255,255,${a})`
        ctx.beginPath()
        ctx.arc(px, py, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (prefersReducedMotion()) {
      draw(0)
      const ro = new ResizeObserver(() => draw(0))
      ro.observe(canvas)
      return () => ro.disconnect()
    }

    const loop = createFrameLoop((dt) => draw(Math.min(0.05, dt)))
    const ro = new ResizeObserver(() => draw(0))
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) loop.wake()
      else loop.sleep()
    })
    io.observe(canvas)

    return () => {
      loop.sleep()
      ro.disconnect()
      io.disconnect()
    }
  }, [progressRef])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={canvasRef} className="size-full" />
    </div>
  )
}
