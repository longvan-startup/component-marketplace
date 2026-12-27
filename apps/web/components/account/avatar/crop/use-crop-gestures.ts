'use client'

import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'
import { type KeyboardEvent, type RefObject, useEffect, useRef } from 'react'
import {
  type CropState,
  clampCrop,
  coverScale,
  type ImageSize,
  MAX_ZOOM,
  scaleAt,
  stretchCrop,
  zoomAround,
} from './crop-math'

type Gsap = GsapScopeApi['gsap']
type Point = { x: number; y: number }

/* Drag to move, pinch or wheel to zoom, arrow keys and +/- for the keyboard.
   Past an edge the photo gives like a rubber band, then springs back on
   release; a quick flick keeps gliding. `getGsap` is null under reduced
   motion, and then every move lands at once. */
export function useCropGestures({
  stageRef,
  cropRef,
  size,
  diameter,
  apply,
  getGsap,
  onActive,
}: {
  stageRef: RefObject<HTMLElement | null>
  cropRef: { current: CropState }
  size: ImageSize
  diameter: number
  apply: (state: CropState) => void
  getGsap: () => Gsap | null
  onActive: (active: boolean) => void
}) {
  const live = useRef({ apply, getGsap, onActive })
  live.current = { apply, getGsap, onActive }

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const pointers = new Map<number, Point>()
    let pinch: { distance: number; scale: number } | null = null
    let trail: { x: number; y: number; t: number }[] = []
    // The drag as the hand moved it, before the rubber band is applied.
    let drag: CropState = cropRef.current

    const centre = (): Point => {
      const box = stage.getBoundingClientRect()
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    }
    const set = (state: CropState) => {
      cropRef.current = state
      live.current.apply(state)
    }
    const stop = () => live.current.getGsap()?.killTweensOf(cropRef.current)

    // Springs back inside the edges, gliding on in the flick direction first.
    const settle = (velocity: Point) => {
      const from = cropRef.current
      const glide = { ...from, x: from.x + velocity.x * 220, y: from.y + velocity.y * 220 }
      const target = clampCrop(glide, size, diameter)
      const gsap = live.current.getGsap()
      if (!gsap) return set(target)
      const outside = clampCrop(from, size, diameter)
      const wasOut = outside.x !== from.x || outside.y !== from.y
      const proxy = { ...from }
      gsap.to(proxy, {
        ...target,
        duration: wasOut ? 0.75 : 0.6,
        ease: wasOut ? 'elastic.out(1, 0.6)' : 'power3.out',
        onUpdate: () => set({ ...proxy }),
      })
    }

    const down = (event: PointerEvent) => {
      stop()
      stage.setPointerCapture(event.pointerId)
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      trail = []
      drag = cropRef.current
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()] as [Point, Point]
        pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: cropRef.current.scale }
      }
      live.current.onActive(true)
    }

    const move = (event: PointerEvent) => {
      const last = pointers.get(event.pointerId)
      if (!last) return
      const now = { x: event.clientX, y: event.clientY }
      pointers.set(event.pointerId, now)
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()] as [Point, Point]
        const mid = centre()
        const anchor = { x: (a.x + b.x) / 2 - mid.x, y: (a.y + b.y) / 2 - mid.y }
        const min = coverScale(size, diameter)
        const wanted = (pinch.scale * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.distance
        const scale = Math.min(Math.max(wanted, min), min * MAX_ZOOM)
        set(stretchCrop(zoomAround(cropRef.current, scale, anchor), size, diameter))
        return
      }
      drag = { ...drag, x: drag.x + now.x - last.x, y: drag.y + now.y - last.y }
      set(stretchCrop(drag, size, diameter))
      trail = [...trail.slice(-4), { x: now.x, y: now.y, t: event.timeStamp }]
    }

    const up = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      pinch = null
      drag = cropRef.current
      if (pointers.size > 0) return
      const first = trail[0]
      const last = trail[trail.length - 1]
      const dt = first && last ? last.t - first.t : 0
      const recent = last ? event.timeStamp - last.t < 80 : false
      const velocity =
        first && last && dt > 0 && recent
          ? { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt }
          : { x: 0, y: 0 }
      settle(velocity)
      live.current.onActive(false)
    }

    let wheelIdle = 0
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      stop()
      const mid = centre()
      const anchor = { x: event.clientX - mid.x, y: event.clientY - mid.y }
      const scale = cropRef.current.scale * Math.exp(-event.deltaY * 0.0015)
      const min = coverScale(size, diameter)
      const bounded = Math.min(Math.max(scale, min), min * MAX_ZOOM)
      set(clampCrop(zoomAround(cropRef.current, bounded, anchor), size, diameter))
      live.current.onActive(true)
      window.clearTimeout(wheelIdle)
      wheelIdle = window.setTimeout(() => live.current.onActive(false), 400)
    }

    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerup', up)
    stage.addEventListener('pointercancel', up)
    stage.addEventListener('wheel', wheel, { passive: false })
    return () => {
      window.clearTimeout(wheelIdle)
      stop()
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerup', up)
      stage.removeEventListener('pointercancel', up)
      stage.removeEventListener('wheel', wheel)
    }
  }, [stageRef, cropRef, size, diameter])

  /** Slider position 0 to 1, zooming around the centre. */
  const setZoom = (progress: number) => {
    const next = zoomAround(cropRef.current, scaleAt(progress, size, diameter))
    cropRef.current = clampCrop(next, size, diameter)
    apply(cropRef.current)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 32 : 8
    const moves: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    }
    const shift = moves[event.key]
    const zoom = event.key === '+' || event.key === '=' ? 1.1 : event.key === '-' ? 1 / 1.1 : 0
    if (!shift && !zoom) return
    event.preventDefault()
    const now = cropRef.current
    const next = shift
      ? { ...now, x: now.x + shift.x, y: now.y + shift.y }
      : zoomAround(now, now.scale * zoom)
    cropRef.current = clampCrop(next, size, diameter)
    apply(cropRef.current)
  }

  return { setZoom, onKeyDown }
}
