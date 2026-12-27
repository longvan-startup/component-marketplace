'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * The Free card's quiet effects, deliberately smaller than the Pro card's: the
 * ticks pop in on arrival, and under the mouse the card rises a little while a
 * soft light follows the pointer across it and along its edge. Decoration only;
 * under reduced motion nothing moves.
 */
import { type PointerEvent, type ReactNode, useRef } from 'react'
import { RING_MASK } from './ring-mask'

const LIFT_PX = 6

export function FreeFrame({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null)
  /* set once the GSAP scope runs, so it stays null under reduced motion */
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsapRef.current = gsap
    gsap.set(qa('[data-free="light"]'), { xPercent: -50, yPercent: -50 })
    gsap.from(qa('li svg'), {
      scale: 0,
      transformOrigin: '50% 50%',
      duration: 0.45,
      delay: 0.3,
      stagger: 0.14,
      ease: 'back.out(2.2)',
    })
  })

  const react = (pointer: { x: number; y: number } | null) => {
    const gsap = gsapRef.current
    const scope = scopeRef.current
    if (!gsap || !scope) return
    const lights = scope.querySelectorAll('[data-free="light"]')
    gsap.to(scope.firstElementChild, {
      y: pointer ? -LIFT_PX : 0,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    gsap.to(lights, {
      ...(pointer ?? {}),
      opacity: pointer ? 1 : 0,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    react({ x: event.clientX - box.left, y: event.clientY - box.top })
  }

  return (
    <div
      ref={scopeRef}
      onPointerMove={handleMove}
      onPointerLeave={() => react(null)}
      className="h-full"
    >
      <div className="relative h-full">
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
        >
          <div
            data-free="light"
            className="absolute left-0 top-0 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-primary)_14%,transparent),transparent)] opacity-0"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem] p-0.5"
          style={RING_MASK}
        >
          <div
            data-free="light"
            className="absolute left-0 top-0 size-80 rounded-full bg-[radial-gradient(closest-side,var(--color-primary),transparent)] opacity-0"
          />
        </div>
      </div>
    </div>
  )
}
