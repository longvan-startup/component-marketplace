'use client'

import { prefersReducedMotion, tweenTo } from '@marketplace/web-kit/lib/gsap'
/**
 * Single 3D spatial card inside the Home Kinetic Arc Stage. Receives continuous
 * GPU transform updates from the parent spring loop, and adds damped cursor tilt
 * plus optical glass specular sheen while in center focus.
 */
import { type PointerEvent, type RefObject, useRef } from 'react'
import { TIER_LABEL } from '../../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../../features/demo/demo-manifest'
import { useMessages } from '../../../../i18n/client'
import { FeaturedCardStage } from '../featured-card-stage'

export function FeaturedStageCard({
  item,
  demo,
  isCenter,
  cardRef,
  openerRef,
  onSelectOrOpen,
}: {
  item: CatalogItem
  demo: DemoManifest | null
  isCenter: boolean
  cardRef: (el: HTMLDivElement | null) => void
  openerRef?: RefObject<HTMLButtonElement | null>
  onSelectOrOpen: () => void
}) {
  const m = useMessages()
  const tiltRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const isPro = item.accessTier === 'pro'
  const summary = m.catalog.componentCopy[item.slug]?.summary ?? item.summary

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isCenter || e.pointerType !== 'mouse' || e.buttons !== 0 || prefersReducedMotion()) return
    const el = tiltRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    tweenTo(el, {
      rotateY: nx * 5.5,
      rotateX: -ny * 4.5,
      transformPerspective: 1000,
      duration: 0.38,
      ease: 'power2.out',
      overwrite: 'auto',
    })
    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(360px circle at ${(nx * 0.5 + 0.5) * 100}% ${(ny * 0.5 + 0.5) * 100}%, rgba(255,255,255,0.2), transparent 58%)`
      sheenRef.current.style.opacity = '1'
    }
  }

  const onLeave = () => {
    if (tiltRef.current) {
      tweenTo(tiltRef.current, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }
    if (sheenRef.current) sheenRef.current.style.opacity = '0'
  }

  return (
    <div
      ref={cardRef}
      data-arc-card={item.slug}
      data-arc-center={isCenter ? 'true' : 'false'}
      data-parity={isCenter ? undefined : 'off'}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="absolute left-1/2 top-1/2 -ml-[156px] -mt-[170px] h-[340px] w-[312px] will-change-transform sm:-ml-[220px] sm:-mt-[198px] sm:h-[396px] sm:w-[440px]"
    >
      <div
        ref={tiltRef}
        className={`group relative isolate flex h-full w-full flex-col overflow-hidden rounded-[28px] border bg-zinc-950 text-white transition-[border-color,box-shadow] duration-300 ${
          isCenter
            ? isPro
              ? 'border-violet-400/70 shadow-[0_32px_90px_rgba(0,0,0,0.52),0_0_0_1px_rgba(167,139,250,0.28),0_18px_50px_rgba(124,58,237,0.28)]'
              : 'border-white/30 shadow-[0_32px_90px_rgba(0,0,0,0.48),0_0_0_1px_rgba(255,255,255,0.14)]'
            : 'border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.34)]'
        }`}
      >
        <FeaturedCardStage item={item} demo={demo} />

        {/* Optical glass rim highlight + specular cursor sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[28px] ring-1 ring-inset ring-white/12"
        />
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
        />

        {/* Top badges */}
        <div className="relative z-10 flex items-center justify-between gap-2 p-4">
          <span className="truncate rounded-full border border-white/15 bg-zinc-950/75 px-3 py-1 font-mono text-[11px] font-medium text-zinc-100 backdrop-blur-md">
            {m.catalog.categories[item.category]}
          </span>
          {item.accessTier ? (
            <span
              className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide ${
                isPro
                  ? 'bg-primary text-primary-foreground shadow-[0_4px_18px_color-mix(in_srgb,var(--color-violet-500)_55%,transparent)]'
                  : 'border border-emerald-400/45 bg-emerald-950/85 text-emerald-300'
              }`}
            >
              {TIER_LABEL[item.accessTier]}
            </span>
          ) : null}
        </div>

        {/* Bottom glass caption dock */}
        <div className="relative z-10 mt-auto bg-linear-to-t from-zinc-950 via-zinc-950/92 to-transparent px-4 pb-4 pt-16 sm:px-5 sm:pb-5">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
                {item.name}
              </h3>
              <p className="mt-0.5 truncate text-xs text-zinc-300 sm:text-sm">{summary}</p>
            </div>
            <span
              aria-hidden="true"
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                isCenter
                  ? 'bg-white text-zinc-950 shadow-[0_8px_24px_rgba(0,0,0,0.35)] group-hover:bg-violet-100'
                  : 'border border-white/20 bg-white/10 text-white/90'
              }`}
            >
              {m.home.featuredOpenStudio}
            </span>
          </div>
        </div>

        <button
          ref={isCenter ? openerRef : undefined}
          type="button"
          tabIndex={isCenter ? 0 : -1}
          data-featured-open={isCenter ? '' : undefined}
          aria-label={isCenter ? m.demo.open(item.name) : item.name}
          onClick={onSelectOrOpen}
          className="absolute inset-0 z-20 cursor-pointer rounded-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </div>
  )
}
