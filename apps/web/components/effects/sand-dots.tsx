'use client'

import { useEffect, useRef } from 'react'
import { type Grain, sandRipple, stepGrain } from './sand-ripple'
import { type CanvasFrame, useCanvasLoop } from './use-canvas-loop'

/* A dot about every 13px, about 1.3px across, as dense as the hero halftone. */
const SPACING = 13
const OFFSET = 6.5
const RADIUS = 1.3
/* Dots are drawn in a few brightness steps, one fill per step, so thousands of
   dots cost a handful of draw calls. */
const STEPS = 12

/* A field of dots that ripples like sand blown up and to the right, and dents
   under the pointer as the hero dots do. `token` is the colour of the dots.
   Under prefers-reduced-motion the ripples hold still and the pointer does
   nothing. Purely decorative. */
export function SandDots({ token = '--color-violet-300' }: { token?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const grains = useRef<Grain[]>([])
  const gridSize = useRef('')
  const pointer = useRef<{ x: number; y: number } | null>(null)

  /* the pointer is read from the panel, since the canvas ignores it */
  useEffect(() => {
    const panel = canvasRef.current?.closest<HTMLElement>('aside, section')
    if (!panel) return
    const onMove = (event: PointerEvent) => {
      const rect = panel.getBoundingClientRect()
      pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const onLeave = () => {
      pointer.current = null
    }
    panel.addEventListener('pointermove', onMove)
    panel.addEventListener('pointerleave', onLeave)
    return () => {
      panel.removeEventListener('pointermove', onMove)
      panel.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useCanvasLoop(canvasRef, token, (frame: CanvasFrame) => {
    const { ctx, width, height, dt, time, rgb, still } = frame
    const key = `${Math.round(width)}x${Math.round(height)}`
    if (gridSize.current !== key) {
      gridSize.current = key
      grains.current = []
      for (let y = OFFSET; y < height; y += SPACING) {
        for (let x = OFFSET; x < width; x += SPACING) {
          grains.current.push({ x, y, press: 0, ox: 0, oy: 0, vx: 0, vy: 0 })
        }
      }
    }

    const paths = Array.from({ length: STEPS }, () => new Path2D())
    for (const grain of grains.current) {
      if (!still) stepGrain(grain, pointer.current, dt)
      const ripple = sandRipple(grain.x, grain.y, still ? 0 : time)
      const show = Math.min(1, Math.max(ripple.show, grain.press * 0.9))
      const step = Math.min(STEPS - 1, Math.round(show * (STEPS - 1)))
      const x = grain.x + ripple.dx + grain.ox
      const y = grain.y + ripple.dy + grain.oy
      const r = RADIUS * ripple.size * (1 + 0.25 * grain.press)
      const path = paths[step]
      if (!path) continue
      path.moveTo(x + r, y)
      path.arc(x, y, r, 0, Math.PI * 2)
    }
    for (const [step, path] of paths.entries()) {
      if (step === 0) continue
      ctx.fillStyle = `rgba(${rgb}, ${(step / (STEPS - 1)).toFixed(3)})`
      ctx.fill(path)
    }
  })

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}
