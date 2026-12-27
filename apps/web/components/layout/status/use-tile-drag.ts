'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
/**
 * Pointer drag for the zero tile on the 404 page. The tile follows the pointer,
 * leans with the speed of the drag, and on release either snaps into the gap or
 * drops back to where it fell. A press without movement is a click, so a mouse,
 * a finger and Enter or Space all toggle the same two places.
 */
import { type PointerEvent, type RefObject, useEffect, useLayoutEffect, useRef } from 'react'

/* Where the zero lies after falling, as a share of its own size. */
const FALLEN = { x: 0.45, y: 0.92, rotation: 16 }
/* A press that moves less than this, in px, is a click. */
const CLICK_SLOP = 5
/* The zero snaps in when it is released this close to the gap, as a share of its width. */
const SNAP = 0.5
const MAX_TILT = 14

type Drag = {
  id: number
  px: number
  py: number
  x: number
  y: number
  lastX: number
  moved: boolean
}

/** The fallen pose in px, so it follows the tile size at every breakpoint. */
export function fallenPose(tile: HTMLElement) {
  return {
    x: tile.offsetWidth * FALLEN.x,
    y: tile.offsetHeight * FALLEN.y,
    rotation: FALLEN.rotation,
  }
}

/* The translate part of the transform GSAP wrote, wherever a tween left it. */
function offsetOf(tile: HTMLElement) {
  const matrix = new DOMMatrixReadOnly(getComputedStyle(tile).transform)
  return { x: matrix.m41, y: matrix.m42 }
}

export function useTileDrag(
  tileRef: RefObject<HTMLButtonElement | null>,
  fixed: boolean,
  onPlace: (fixed: boolean) => void,
) {
  const drag = useRef<Drag | null>(null)
  const dragged = useRef(false)

  /* GSAP owns the transform from the first frame */
  useLayoutEffect(() => {
    const tile = tileRef.current
    if (tile) tweenTo(tile, { ...fallenPose(tile), duration: 0 })
  }, [tileRef])

  /* the fallen pose is in px, so it is measured again when the tile resizes */
  useEffect(() => {
    if (fixed) return
    const settle = () => {
      const tile = tileRef.current
      if (tile && !drag.current) tweenTo(tile, { ...fallenPose(tile), duration: 0 })
    }
    window.addEventListener('resize', settle)
    return () => window.removeEventListener('resize', settle)
  }, [fixed, tileRef])

  function place(next: boolean) {
    const tile = tileRef.current
    if (!tile) return
    tweenTo(
      tile,
      next
        ? { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(2)' }
        : { ...fallenPose(tile), scale: 1, duration: 0.75, ease: 'bounce.out' },
    )
    onPlace(next)
  }

  function finish(event: PointerEvent<HTMLButtonElement>, dropped: boolean) {
    const current = drag.current
    if (!current || event.pointerId !== current.id) return
    drag.current = null
    const tile = event.currentTarget
    if (!current.moved) {
      tweenTo(tile, { scale: 1, duration: 0.15 })
      return
    }
    dragged.current = true
    const { x, y } = offsetOf(tile)
    place(dropped && Math.hypot(x, y) < tile.offsetWidth * SNAP)
  }

  return {
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      /* one pointer at a time, so a second finger cannot make the tile jump */
      if (drag.current || event.button !== 0) return
      const tile = event.currentTarget
      tile.setPointerCapture(event.pointerId)
      const { x, y } = offsetOf(tile)
      drag.current = {
        id: event.pointerId,
        px: event.clientX,
        py: event.clientY,
        x,
        y,
        lastX: event.clientX,
        moved: false,
      }
      dragged.current = false
      tweenTo(tile, { scale: 1.06, duration: 0.15, ease: 'power2.out' })
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      const current = drag.current
      if (!current || event.pointerId !== current.id) return
      const dx = event.clientX - current.px
      const dy = event.clientY - current.py
      if (!current.moved && Math.hypot(dx, dy) < CLICK_SLOP) return
      current.moved = true
      const lean = (event.clientX - current.lastX) * 1.5
      current.lastX = event.clientX
      const tile = event.currentTarget
      tweenTo(tile, { x: current.x + dx, y: current.y + dy, duration: 0 })
      tweenTo(tile, {
        rotation: Math.max(-MAX_TILT, Math.min(MAX_TILT, lean)),
        duration: 0.25,
        ease: 'power2.out',
      })
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => finish(event, true),
    onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => finish(event, false),
    onClick() {
      /* the click that ends a drag is not a toggle */
      if (dragged.current) {
        dragged.current = false
        return
      }
      place(!fixed)
    },
  }
}
