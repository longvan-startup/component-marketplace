'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Spring-physics ring hook driving the 3D Spatial Kinetic Arc Stage. Updates
 * GPU transforms directly via GSAP createFrameLoop (0% idle CPU when settled),
 * supports mouse/touch drag-and-flick, horizontal trackpad scrub, and auto-orbit.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import {
  applyArcPose,
  computeArcPose,
  createArcDrag,
  shortestRingDelta,
  stepRingSpring,
  wrapRingIndex,
} from './featured-arc-math'

const DRAG_PX_PER_CARD = 250
const DRAG_SLOP_PX = 8
const AUTO_ORBIT_MS = 5600

export function useFeaturedArc(count: number, modalOpen: boolean) {
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const ringRef = useRef({ pos: 0, target: 0, vel: 0, dragging: false, compact: false })
  const dragRef = useRef(createArcDrag())
  const interactRef = useRef({ hovered: false, focused: false, visible: false })
  const swallowClickRef = useRef(false)
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const paintArc = useCallback(() => {
    const { pos, vel, compact } = ringRef.current
    for (let i = 0; i < count; i += 1) {
      const el = cardRefs.current[i]
      if (el) applyArcPose(el, computeArcPose(shortestRingDelta(i, pos, count), vel, compact))
    }
  }, [count])

  const commitTarget = useCallback(
    (nextTarget: number) => {
      const ring = ringRef.current
      ring.target = nextTarget
      setActiveIndex(wrapRingIndex(nextTarget, count))
      if (prefersReducedMotion()) {
        ring.pos = nextTarget
        ring.vel = 0
        paintArc()
      } else {
        loopRef.current?.wake()
      }
    },
    [count, paintArc],
  )

  const orbitTo = useCallback(
    (targetIdx: number) => {
      if (count <= 1) return
      const ring = ringRef.current
      commitTarget(ring.pos + shortestRingDelta(targetIdx, ring.pos, count))
    },
    [count, commitTarget],
  )

  const step = useCallback(
    (delta: 1 | -1) => {
      if (count <= 1) return
      commitTarget(Math.round(ringRef.current.target) + delta)
    },
    [count, commitTarget],
  )

  useEffect(() => {
    const stage = stageRef.current
    const scope = sectionRef.current
    if (!stage || count === 0) return
    const syncCompact = () => {
      ringRef.current.compact = stage.clientWidth < 640
      paintArc()
    }
    syncCompact()
    const ro = new ResizeObserver(syncCompact)
    ro.observe(stage)

    const loop = createFrameLoop((dt) => {
      const ring = ringRef.current
      if (ring.dragging) return paintArc()
      const next = stepRingSpring(ring.pos, ring.vel, ring.target, dt)
      ring.pos = next.pos
      ring.vel = next.vel
      paintArc()
      if (next.settled) loop.sleep()
    })
    loopRef.current = loop

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 14) return
      e.preventDefault()
      commitTarget(Math.round(ringRef.current.target + Math.sign(e.deltaX)))
    }
    const onDragStart = (e: Event) => e.preventDefault()
    stage.addEventListener('wheel', onWheel, { passive: false })
    stage.addEventListener('dragstart', onDragStart)

    let io: IntersectionObserver | null = null
    let timer: ReturnType<typeof setInterval> | null = null
    if (scope && count > 1 && !prefersReducedMotion()) {
      io = new IntersectionObserver(([entry]) => {
        interactRef.current.visible = Boolean(entry?.isIntersecting)
      })
      io.observe(scope)
      timer = setInterval(() => {
        const i = interactRef.current
        if (
          i.visible &&
          !i.hovered &&
          !i.focused &&
          !ringRef.current.dragging &&
          !modalOpen &&
          !document.hidden
        ) {
          step(1)
        }
      }, AUTO_ORBIT_MS)
    }

    return () => {
      ro.disconnect()
      io?.disconnect()
      if (timer) clearInterval(timer)
      stage.removeEventListener('wheel', onWheel)
      stage.removeEventListener('dragstart', onDragStart)
      loop.sleep()
    }
  }, [count, modalOpen, paintArc, commitTarget, step])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragRef.current = createArcDrag(true, e.pointerId, e.clientX, ringRef.current.pos)
    ringRef.current.vel = 0
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d.active) return
    const dxTotal = e.clientX - d.x0
    if (!d.moved) {
      if (Math.abs(dxTotal) <= DRAG_SLOP_PX) return
      d.moved = true
      ringRef.current.dragging = true
      if (!d.captured) {
        d.captured = true
        e.currentTarget.setPointerCapture(d.pid)
      }
      loopRef.current?.wake()
    }
    const now = performance.now()
    const dt = Math.max(8, now - d.lt) / 1000
    const nextPos = d.p0 - dxTotal / DRAG_PX_PER_CARD
    ringRef.current.vel = -(e.clientX - d.lx) / DRAG_PX_PER_CARD / dt
    ringRef.current.pos = nextPos
    d.lx = e.clientX
    d.lt = now
    setActiveIndex(wrapRingIndex(nextPos, count))
  }

  const onPointerUp = () => {
    const d = dragRef.current
    if (!d.active) return
    d.active = false
    if (!d.moved) return
    ringRef.current.dragging = false
    swallowClickRef.current = true
    setTimeout(() => {
      swallowClickRef.current = false
    }, 0)
    commitTarget(Math.round(ringRef.current.pos + ringRef.current.vel * 0.22))
  }

  return {
    activeIndex,
    sectionRef,
    stageRef,
    cardRefs,
    interactRef,
    swallowClickRef,
    orbitTo,
    step,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
