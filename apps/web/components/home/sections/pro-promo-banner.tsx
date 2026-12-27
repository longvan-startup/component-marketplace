'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * Interactive Luva Pro advertisement band for the Home page. Shares the Pricing
 * VIP frame motion language (pulsing violet halo, spinning conic border beam,
 * sweeping light shine, twinkling sparks, floating crown, 3D pointer tilt and
 * spotlight) plus orbital motion around the Pro Vault emblem.
 */
import Link from 'next/link'
import { type PointerEvent, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { RING_MASK } from '../../pricing/ring-mask'
import { playVip, type VipPointer } from '../../pricing/vip-motion'
import { ProVaultVisual } from './pro-vault-visual'

const BANNER_SPARKS = [
  { id: 's1', left: 52, top: 14, size: 12 },
  { id: 's2', left: 66, top: 76, size: 14 },
  { id: 's3', left: 78, top: 10, size: 10 },
  { id: 's4', left: 93, top: 44, size: 13 },
  { id: 's5', left: 86, top: 82, size: 11 },
  { id: 's6', left: 42, top: 80, size: 9 },
]

export function ProPromoBanner() {
  const m = useMessages().home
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

    const vip = playVip(
      gsap,
      { card, halo, beam, shine, spot, crown, sparks: qa('[data-vip="spark"]') },
      { tiltDeg: 3.5 },
    )
    pointer.current = vip

    const anims: { pause: () => unknown; resume: () => unknown }[] = [...vip.animations]
    const cw = q('[data-vip-orbit="cw"]')
    const ccw = q('[data-vip-orbit="ccw"]')
    if (cw) anims.push(gsap.to(cw, { rotation: 360, duration: 18, ease: 'none', repeat: -1 }))
    if (ccw) anims.push(gsap.to(ccw, { rotation: -360, duration: 14, ease: 'none', repeat: -1 }))
    qa('[data-vip-float]').forEach((el, index) => {
      anims.push(
        gsap.to(el, {
          y: index % 2 === 0 ? -7 : 7,
          duration: 2.3 + index * 0.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        }),
      )
    })
    return observeMotion(scope, anims)
  })

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    pointer.current?.move(event.clientX - box.left, event.clientY - box.top, box.width, box.height)
  }

  return (
    <section aria-labelledby="home-pro-promo-title">
      <div
        ref={scopeRef}
        onPointerMove={handleMove}
        onPointerLeave={() => pointer.current?.leave()}
        className="relative"
      >
        <div data-vip="card" className="relative isolate">
          {/* Outer breathing violet aurora behind the Pro stage */}
          <div
            data-vip="halo"
            aria-hidden="true"
            className="absolute -inset-1.5 -z-10 rounded-[2rem] bg-violet-500 opacity-40 blur-2xl"
          />

          <div className="relative isolate overflow-hidden rounded-3xl border border-transparent bg-stage bg-origin-border bg-[radial-gradient(115%_85%_at_84%_12%,var(--color-violet-600),var(--color-violet-800)_34%,transparent_76%)] p-7 text-white shadow-2xl sm:p-10">
            {/* Architectural fading dot matrix */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(color-mix(in_srgb,white_28%,transparent)_1px,transparent_1.5px)] bg-size-[18px_18px] opacity-45 [mask-image:linear-gradient(to_left,black,transparent_64%)]"
            />

            {/* Interactive pointer spotlight + periodic diagonal gleam + sparkles + crown */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
            >
              <div
                data-vip="spot"
                className="absolute left-0 top-0 size-96 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-violet-300)_42%,transparent),transparent)] opacity-0 mix-blend-screen"
              />
              <div
                data-vip="shine"
                className="absolute inset-y-0 left-0 w-1/4 bg-linear-to-r from-transparent via-white/18 to-transparent opacity-0"
              />
              {BANNER_SPARKS.map((spark) => (
                <svg
                  key={spark.id}
                  data-vip="spark"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="absolute text-violet-200 opacity-75"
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
                className="absolute right-6 top-6 size-8 text-white drop-shadow-[0_0_12px_var(--color-violet-300)] sm:right-8 sm:top-7 sm:size-9"
              >
                <path d="M3 7.5 7.5 11 12 4l4.500 7L21 7.500 19.200 17H4.800L3 7.500ZM5 19h14v2H5v-2Z" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-violet-200">
                  {m.proPromoLabel}
                </p>
                <h2
                  id="home-pro-promo-title"
                  className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  {m.proPromoTitle}
                </h2>
                <p className="mt-3 text-sm leading-6 text-zinc-200 sm:text-base">
                  {m.proPromoBody}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/pricing"
                    className={buttonClasses({
                      size: 'lg',
                      className:
                        'min-h-11 bg-violet-600 px-6 text-white shadow-[0_0_24px_rgba(139,92,246,0.55)] hover:bg-violet-500 active:scale-[0.97]',
                    })}
                  >
                    {m.proPromoCta}
                  </Link>
                  <Link
                    href="/components"
                    className="inline-flex min-h-11 items-center justify-center rounded-badge border border-white/25 bg-white/10 px-5 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 active:scale-[0.97]"
                  >
                    {m.proPromoSecondary}
                  </Link>
                </div>
              </div>

              <ProVaultVisual />
            </div>

            {/* Spinning conic perimeter beam masked to a 2px luminous ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl p-0.5"
              style={RING_MASK}
            >
              <div
                data-vip="beam"
                className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(transparent_0_62%,var(--color-violet-400)_78%,white_86%,var(--color-violet-400)_92%,transparent_100%)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
