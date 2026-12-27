'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Reusable GSAP motion hook for segmented tab docks. Drives a spring-sliding
 * active pill with subtle elastic squash + optional moving glint sweep, plus a
 * gliding hover highlight. Falls back cleanly to static positioning under
 * prefers-reduced-motion.
 */
import { type PointerEvent, type RefObject, useCallback, useEffect, useRef } from 'react'

type Gsap = GsapScopeApi['gsap']

export function useTabDockMotion(
  containerRef: RefObject<HTMLElement | null>,
  pillRef: RefObject<HTMLElement | null>,
  hoverRef: RefObject<HTMLElement | null>,
  activeKey: string,
  attrName: string,
) {
  const gsapRef = useRef<Gsap | null>(null)
  const placedRef = useRef(false)
  const lastXRef = useRef<number | null>(null)

  useGsapScope(containerRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  const syncPill = useCallback(
    (animate: boolean) => {
      const container = containerRef.current
      const pill = pillRef.current
      if (!container || !pill) return
      const target = container.querySelector<HTMLElement>(`[${attrName}="${activeKey}"]`)
      if (!target || target.offsetWidth === 0) return

      const x = target.offsetLeft
      const y = target.offsetTop
      const width = target.offsetWidth
      const height = target.offsetHeight
      const gsap = gsapRef.current
      const shouldAnimate = animate && placedRef.current && gsap !== null
      const moved = lastXRef.current !== null && Math.abs(x - lastXRef.current) > 4
      placedRef.current = true
      lastXRef.current = x

      if (!shouldAnimate || !gsap) {
        pill.style.transform = `translate3d(${x}px, ${y}px, 0)`
        pill.style.width = `${width}px`
        pill.style.height = `${height}px`
        pill.style.opacity = '1'
        return
      }

      gsap.to(pill, {
        x,
        y,
        width,
        height,
        opacity: 1,
        duration: 0.28,
        ease: 'back.out(1.45)',
        overwrite: 'auto',
      })

      if (moved) {
        gsap.killTweensOf(pill, 'scaleX,scaleY')
        gsap.fromTo(
          pill,
          { scaleX: 1.07, scaleY: 0.9 },
          { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'elastic.out(1, 0.55)', overwrite: false },
        )
        const sheen = pill.querySelector<HTMLElement>('[data-pill-sheen]')
        if (sheen) {
          gsap.fromTo(
            sheen,
            { xPercent: -135, opacity: 0.75 },
            { xPercent: 240, opacity: 0, duration: 0.38, ease: 'power2.out', overwrite: 'auto' },
          )
        }
      }
    },
    [activeKey, attrName, containerRef, pillRef],
  )

  useEffect(() => {
    syncPill(true)
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => syncPill(false))
    ro.observe(container)
    return () => ro.disconnect()
  }, [containerRef, syncPill])

  const onItemEnter = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === 'touch') return
      const hover = hoverRef.current
      const gsap = gsapRef.current
      if (!hover || !gsap) return
      const el = event.currentTarget
      gsap.to(hover, {
        x: el.offsetLeft,
        y: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
        opacity: 1,
        duration: 0.18,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    },
    [hoverRef],
  )

  const onDockLeave = useCallback(() => {
    const hover = hoverRef.current
    const gsap = gsapRef.current
    if (!hover || !gsap) return
    gsap.to(hover, { opacity: 0, duration: 0.16, ease: 'power2.out', overwrite: 'auto' })
  }, [hoverRef])

  return { onItemEnter, onDockLeave, gsapRef }
}
