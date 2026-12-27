'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * Hero CTA pair with GSAP magnetic pointer pull, cursor spotlight, periodic
 * diagonal specular gleam on the primary pill, and a spinning violet perimeter
 * beam + crown hover lift on the Pro pill. Skips all tweens under reduced motion.
 */
import Link from 'next/link'
import { type PointerEvent, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { RING_MASK } from '../../pricing/ring-mask'

interface MagnetApi {
  move: (x: number, y: number, w: number, h: number) => void
  leave: () => void
}

function attachMagnet(
  gsap: GsapScopeApi['gsap'],
  btn: HTMLElement,
  strengthX: number,
  strengthY: number,
): MagnetApi {
  const glow = btn.querySelector<HTMLElement>('[data-cta-glow]')
  const label = btn.querySelector<HTMLElement>('[data-cta-label]')
  const moveX = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' })
  const moveY = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' })
  const labelX = label ? gsap.quickTo(label, 'x', { duration: 0.35, ease: 'power3.out' }) : null
  const labelY = label ? gsap.quickTo(label, 'y', { duration: 0.35, ease: 'power3.out' }) : null
  const glowX = glow ? gsap.quickTo(glow, 'x', { duration: 0.25, ease: 'power2.out' }) : null
  const glowY = glow ? gsap.quickTo(glow, 'y', { duration: 0.25, ease: 'power2.out' }) : null

  if (glow) gsap.set(glow, { xPercent: -50, yPercent: -50, opacity: 0 })

  return {
    move: (x, y, w, h) => {
      const rx = x / w - 0.5
      const ry = y / h - 0.5
      moveX(rx * strengthX * 2)
      moveY(ry * strengthY * 2)
      labelX?.(rx * strengthX * 0.7)
      labelY?.(ry * strengthY * 0.7)
      glowX?.(x)
      glowY?.(y)
      if (glow) gsap.to(glow, { opacity: 1, duration: 0.2, overwrite: 'auto' })
    },
    leave: () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' })
      if (label) {
        gsap.to(label, { x: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
      }
      if (glow) gsap.to(glow, { opacity: 0, duration: 0.3, overwrite: 'auto' })
    },
  }
}

export function HeroActions() {
  const m = useMessages().home
  const scopeRef = useRef<HTMLDivElement>(null)
  const primaryMag = useRef<MagnetApi | null>(null)
  const proMag = useRef<MagnetApi | null>(null)

  useGsapScope(scopeRef, ({ gsap, q, scope }) => {
    const primary = q<HTMLElement>('[data-hero-cta="primary"]')
    const pro = q<HTMLElement>('[data-hero-cta="pro"]')
    const shine = q<HTMLElement>('[data-cta-shine]')
    const beam = q<HTMLElement>('[data-pro-beam]')

    if (primary) primaryMag.current = attachMagnet(gsap, primary, 6, 3.5)
    if (pro) proMag.current = attachMagnet(gsap, pro, 5, 3)

    const anims: { pause: () => unknown; resume: () => unknown }[] = []
    if (shine) {
      anims.push(
        gsap.fromTo(
          shine,
          { xPercent: -170, skewX: -20, opacity: 0.9 },
          {
            xPercent: 420,
            duration: 1.35,
            ease: 'power2.inOut',
            repeat: -1,
            repeatDelay: 3.1,
          },
        ),
      )
    }

    if (beam) {
      anims.push(gsap.to(beam, { rotation: 360, duration: 4.2, ease: 'none', repeat: -1 }))
    }
    return observeMotion(scope, anims)
  })

  const onMove = (ref: typeof primaryMag) => (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    ref.current?.move(event.clientX - box.left, event.clientY - box.top, box.width, box.height)
  }

  return (
    <div ref={scopeRef} className="flex flex-wrap justify-center gap-3 pt-2">
      <Link
        href="/components"
        data-hero-cta="primary"
        onPointerMove={onMove(primaryMag)}
        onPointerLeave={() => primaryMag.current?.leave()}
        className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-badge bg-primary px-6 text-base font-medium text-primary-foreground shadow-[0_10px_28px_color-mix(in_srgb,var(--color-violet-600)_38%,transparent)] transition-shadow duration-200 hover:shadow-[0_14px_34px_color-mix(in_srgb,var(--color-violet-500)_52%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.96]"
      >
        <span
          data-cta-glow=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 size-28 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.42),transparent)] opacity-0"
        />
        <span
          data-cta-shine=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/30 to-transparent opacity-0"
        />
        <span data-cta-label="" className="relative z-10 inline-flex items-center gap-2">
          <span>{m.explore}</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            <path d="M3.5 8h9" />
            <path d="M8.5 3.5 13 8l-4.5 4.5" />
          </svg>
        </span>
      </Link>

      <Link
        href="/pricing"
        data-hero-cta="pro"
        onPointerMove={onMove(proMag)}
        onPointerLeave={() => proMag.current?.leave()}
        className="group relative isolate inline-flex h-12 items-center justify-center overflow-hidden rounded-badge border border-border bg-card/90 px-6 text-base font-medium text-foreground shadow-sm transition-colors duration-200 hover:border-primary/40 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.96]"
      >
        {/* Spinning violet perimeter beam masked to a crisp 1.5px pill ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-badge p-[1.5px] opacity-75 transition-opacity duration-200 group-hover:opacity-100"
          style={RING_MASK}
        >
          <span
            data-pro-beam=""
            className="absolute left-1/2 top-1/2 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(transparent_0_58%,var(--color-violet-500)_76%,var(--color-violet-300)_85%,var(--color-violet-500)_93%,transparent_100%)]"
          />
        </span>

        <span
          data-cta-glow=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 size-28 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-violet-400)_28%,transparent),transparent)] opacity-0"
        />

        <span data-cta-label="" className="relative z-10 inline-flex items-center gap-2">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:rotate-6"
          >
            <path d="M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19.2 17H4.8L3 7.5ZM5 19h14v2H5v-2Z" />
          </svg>
          <span>{m.viewPricing}</span>
        </span>
      </Link>
    </div>
  )
}
