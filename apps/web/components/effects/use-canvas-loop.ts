'use client'

import { readTokenRgb } from '@marketplace/web-kit/lib/color'
import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
import { type RefObject, useEffect, useRef } from 'react'

/* What a canvas effect gets to draw one frame. The canvas is already cleared and
   scaled to CSS px, so `width` and `height` are the px size on screen. */
export type CanvasFrame = {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  /* seconds since the last frame, capped so a stalled tab does not jump */
  dt: number
  /* seconds the effect has been running */
  time: number
  /* the colour token as "r, g, b", ready for rgba(...) */
  rgb: string
  /* true under prefers-reduced-motion: draw one still frame, spawn nothing new */
  still: boolean
}

/* Runs a canvas effect on GSAP's ticker, only while it can be seen: the loop
   sleeps when the canvas is off screen or the tab is hidden. The colour is read
   from a design token and read again when the theme changes. Under
   prefers-reduced-motion it draws a single still frame (and again on resize). */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  token: string,
  draw: (frame: CanvasFrame) => void,
) {
  const drawRef = useRef(draw)
  useEffect(() => {
    drawRef.current = draw
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const still = prefersReducedMotion()
    let rgb = readTokenRgb(canvas, token)
    let time = 0

    const render = (dt: number) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const pxW = Math.round(rect.width * dpr)
      const pxH = Math.round(rect.height * dpr)
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW
        canvas.height = pxH
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, rect.width, rect.height)
      time += dt
      drawRef.current({ ctx, width: rect.width, height: rect.height, dt, time, rgb, still })
    }

    const resize = new ResizeObserver(() => render(0))
    resize.observe(canvas)
    const theme = new MutationObserver(() => {
      rgb = readTokenRgb(canvas, token)
      render(0)
    })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    if (still) {
      render(0)
      return () => {
        resize.disconnect()
        theme.disconnect()
      }
    }

    const loop = createFrameLoop((dt) => render(Math.min(0.05, dt)))
    let inView = false
    const sync = () => (inView && !document.hidden ? loop.wake() : loop.sleep())
    const view = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting)
      sync()
    })
    view.observe(canvas)
    document.addEventListener('visibilitychange', sync)

    return () => {
      loop.sleep()
      resize.disconnect()
      theme.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [canvasRef, token])
}
