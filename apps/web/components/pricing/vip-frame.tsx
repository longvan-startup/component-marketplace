'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * Dresses the Pro card up: a halo behind it, a light running round its edge, a
 * passing shine, twinkling stars, a crown, and a tilt with a spotlight under the
 * mouse. All layers are decoration over the card and take no clicks. Under
 * reduced motion the card keeps a still halo, stars and crown.
 */
import { type PointerEvent, type ReactNode, useRef } from 'react'
import { RING_MASK } from './ring-mask'
import { playVip, type VipPointer } from './vip-motion'

/* left and top in % of the card, size in px; kept clear of the text */
const SPARKS = [
  { id: 'a', left: 38, top: 8, size: 14 },
  { id: 'b', left: 62, top: 15, size: 10 },
  { id: 'c', left: 88, top: 30, size: 16 },
  { id: 'd', left: 72, top: 6, size: 8 },
  { id: 'e', left: 92, top: 56, size: 10 },
  { id: 'f', left: 24, top: 5, size: 9 },
  { id: 'g', left: 80, top: 68, size: 13 },
  { id: 'h', left: 55, top: 27, size: 7 },
]

export function VipFrame({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<VipPointer | null>(null)

  useGsapScope(scopeRef, ({ gsap, q, qa, scope }) => {
    const part = (name: string) => q<HTMLElement>(`[data-vip="${name}"]`)
    const card = part('card')
    const halo = part('halo')
    const beam = part('beam')
    const shine = part('shine')
    const spot = part('spot')
    const crown = part('crown')
    if (!card || !halo || !beam || !shine || !spot || !crown) return
    const sparks = qa('[data-vip="spark"]')
    const vip = playVip(gsap, { card, halo, beam, shine, spot, crown, sparks })
    pointer.current = vip
    return observeMotion(scope, vip.animations)
  })

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    pointer.current?.move(event.clientX - box.left, event.clientY - box.top, box.width, box.height)
  }

  return (
    <div
      ref={scopeRef}
      onPointerMove={handleMove}
      onPointerLeave={() => pointer.current?.leave()}
      className="h-full"
    >
      <div data-vip="card" className="relative isolate h-full">
        <div
          data-vip="halo"
          aria-hidden="true"
          className="absolute -inset-1 -z-10 rounded-[2.25rem] bg-violet-500 opacity-35 blur-2xl"
        />
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
        >
          <div
            data-vip="spot"
            className="absolute left-0 top-0 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-violet-300)_38%,transparent),transparent)] opacity-0 mix-blend-screen"
          />
          <div
            data-vip="shine"
            className="absolute inset-y-0 left-0 w-1/4 bg-linear-to-r from-transparent via-white/15 to-transparent opacity-0"
          />
          {SPARKS.map((spark) => (
            <svg
              key={spark.id}
              data-vip="spark"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="absolute text-violet-300 opacity-70"
              style={{
                left: `${spark.left}%`,
                top: `${spark.top}%`,
                width: spark.size,
                height: spark.size,
              }}
            >
              <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" />
            </svg>
          ))}
          <svg
            data-vip="crown"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="absolute right-7 top-7 size-10 text-white drop-shadow-[0_0_10px_var(--color-violet-300)] sm:right-9 sm:top-8"
          >
            <path d="M3 7.5 7.5 11 12 4l4.500 7L21 7.500 19.200 17H4.800L3 7.500ZM5 19h14v2H5v-2Z" />
          </svg>
        </div>
        {/* the running edge light: a spinning cone, masked down to a 2px ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem] p-0.5"
          style={RING_MASK}
        >
          <div
            data-vip="beam"
            className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(transparent_0_62%,var(--color-violet-400)_78%,white_86%,var(--color-violet-400)_92%,transparent_100%)]"
          />
        </div>
      </div>
    </div>
  )
}
