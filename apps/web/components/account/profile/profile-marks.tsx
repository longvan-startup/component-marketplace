'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
import { useRef } from 'react'

/* Figma "Logo Mark Pattern" (268:5468): outlined rounded squares, the Luva logo
   mark, on the right of the profile hero. Size and corner radius in px, angle in
   degrees, place as a share of the hero from the right and px from the top.
   `depth` is how far a mark follows the pointer, so near marks move more. */
const MARKS = [
  { size: 150, radius: 27, angle: -12, right: '19%', top: -48, depth: 34 },
  { size: 100, radius: 18, angle: 18, right: '9%', top: 96, depth: 22 },
  { size: 70, radius: 13, angle: -30, right: '36%', top: 78, depth: 46 },
  { size: 85, radius: 15, angle: 8, right: '2%', top: -14, depth: 18 },
  { size: 55, radius: 10, angle: -20, right: '24%', top: 150, depth: 52 },
] as const

/* The marks pop in one after another, then each turns slowly on its own (half
   one way, half the other), drifts in a small loop, and leans toward the pointer
   by its depth. A soft violet light follows the pointer across the hero. Every
   loop pauses off screen or in a hidden tab; with reduced motion nothing moves.
   On a phone the marks are drawn smaller and fainter, so they stay behind the
   name instead of covering it. */
export function ProfileMarks() {
  const layerRef = useRef<HTMLDivElement>(null)

  useGsapScope(layerRef, ({ gsap, qa, q, scope }) => {
    const hero = scope.closest('section')
    if (!hero) return
    const marks = qa<HTMLElement>('[data-mark]')
    const anims: gsap.core.Animation[] = []

    gsap.fromTo(
      qa('[data-mark-shape]'),
      { scale: 0.3, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.1, ease: 'back.out(1.7)', stagger: 0.09, delay: 0.15 },
    )

    marks.forEach((mark, index) => {
      const turn = index % 2 === 0 ? 1 : -1
      anims.push(
        gsap.to(mark.querySelector('[data-mark-shape]'), {
          rotation: `+=${turn * 360}`,
          duration: 28 + index * 7,
          ease: 'none',
          repeat: -1,
        }),
        gsap.to(mark.querySelector('[data-mark-drift]'), {
          x: turn * 14,
          y: -turn * 18,
          duration: 3.6 + index * 0.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        }),
      )
    })

    /* lean toward the pointer, and bring the light along */
    const leans = marks.map((mark) => ({
      x: gsap.quickTo(mark, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(mark, 'y', { duration: 0.9, ease: 'power3.out' }),
      depth: Number(mark.dataset.depth),
    }))
    const glow = q<HTMLElement>('[data-mark-glow]')
    const glowX = glow ? gsap.quickTo(glow, 'x', { duration: 0.6, ease: 'power3.out' }) : null
    const glowY = glow ? gsap.quickTo(glow, 'y', { duration: 0.6, ease: 'power3.out' }) : null
    const onMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      for (const lean of leans) {
        lean.x(px * lean.depth)
        lean.y(py * lean.depth)
      }
      glowX?.(event.clientX - rect.left - rect.width * 0.75)
      glowY?.(event.clientY - rect.top - rect.height * 0.5)
    }
    const onLeave = () => {
      for (const lean of leans) {
        lean.x(0)
        lean.y(0)
      }
      glowX?.(0)
      glowY?.(0)
    }
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    const stopMotion = observeMotion(hero, anims)
    return () => {
      stopMotion()
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  })

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <span
        data-mark-glow=""
        className="absolute left-3/4 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-primary)_26%,transparent),transparent)] will-change-transform"
      />
      <div className="absolute inset-0 origin-top-right scale-[0.55] opacity-75 md:scale-100 md:opacity-100">
        {MARKS.map((mark) => (
          <span
            key={`${mark.right}-${mark.top}`}
            data-mark=""
            data-depth={mark.depth}
            className="absolute will-change-transform"
            style={{ right: mark.right, top: mark.top, width: mark.size, height: mark.size }}
          >
            <span data-mark-drift="" className="block size-full will-change-transform">
              <span
                data-mark-shape=""
                className="block size-full border-2 border-primary/40 shadow-[0_0_18px_-4px_color-mix(in_srgb,var(--color-primary)_45%,transparent)] will-change-transform"
                style={{ borderRadius: mark.radius, transform: `rotate(${mark.angle}deg)` }}
              />
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
