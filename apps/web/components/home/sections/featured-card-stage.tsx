'use client'

/**
 * Animated visual stage inside FeaturedCard. Renders demo posters (with live
 * GSAP motion on Stacked Bars) and animated studio stages for Shimmer Skeleton
 * Block, Fade List Group, and other featured cards without a full iframe demo.
 */
import { useRef } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '../../catalog/demo/demo-card-posters'

function ShimmerStage() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full flex-col justify-center gap-3 overflow-hidden bg-[radial-gradient(circle_at_50%_20%,rgba(124,58,237,0.18),#0c0b14_72%)] px-6 pb-16 pt-12"
    >
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900/90 p-3.5">
        <div className="flex items-center gap-3">
          <span className="size-9 shrink-0 rounded-full bg-white/12" />
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-2.5 w-3/4 rounded-full bg-white/18" />
            <span className="h-2 w-1/2 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="mt-3 h-8 w-full rounded-lg bg-white/8" />
        <span
          data-stage-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-linear-to-r from-transparent via-violet-300/35 to-transparent"
        />
      </div>
      <div className="relative h-2.5 w-4/5 overflow-hidden rounded-full bg-white/12">
        <span
          data-stage-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/35 to-transparent"
        />
      </div>
      <div className="relative h-2.5 w-3/5 overflow-hidden rounded-full bg-white/10">
        <span
          data-stage-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/30 to-transparent"
        />
      </div>
    </div>
  )
}

function ToolStage() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(124,58,237,0.22),#0b0a14_72%)] px-6 pb-16 pt-12"
    >
      <div className="relative flex w-48 flex-col gap-3 overflow-hidden rounded-xl border border-white/12 bg-zinc-900/90 p-4 shadow-lg">
        <div data-stage-fade="" className="h-2.5 w-2/3 rounded-full bg-violet-400/80" />
        <div data-stage-fade="" className="h-2.5 w-full rounded-full bg-white/18" />
        <div data-stage-fade="" className="h-2.5 w-4/5 rounded-full bg-emerald-400/65" />
      </div>
    </div>
  )
}

function FadeListStage() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center gap-2.5 bg-[radial-gradient(circle_at_35%_25%,rgba(139,92,246,0.26),#0b0a14_72%)] pb-16 pt-12"
    >
      <span
        data-stage-fade=""
        className="h-16 w-11 -rotate-6 rounded-xl border border-white/15 bg-violet-500/30"
      />
      <span
        data-stage-fade=""
        className="h-20 w-12 rounded-xl border border-violet-300/45 bg-violet-500/50 shadow-[0_0_24px_rgba(139,92,246,0.35)]"
      />
      <span
        data-stage-fade=""
        className="h-16 w-11 rotate-6 rounded-xl border border-white/15 bg-violet-500/25"
      />
    </div>
  )
}

export function FeaturedCardStage({
  item,
  demo,
}: {
  item: CatalogItem
  demo: DemoManifest | null
}) {
  const scopeRef = useRef<HTMLDivElement>(null)

  useGsapScope(scopeRef, ({ gsap, qa, scope }) => {
    const anims: gsap.core.Animation[] = []
    const shimmers = qa('[data-stage-shimmer]')
    if (shimmers.length) {
      anims.push(
        gsap.fromTo(
          shimmers,
          { xPercent: -130, skewX: -18 },
          {
            xPercent: 320,
            duration: 1.55,
            ease: 'power1.inOut',
            stagger: 0.14,
            repeat: -1,
            repeatDelay: 0.45,
          },
        ),
      )
    }

    const bars = qa('[data-poster-bar]')
    if (bars.length) {
      anims.push(
        gsap.to(bars, {
          scaleY: 0.84,
          transformOrigin: '50% 100%',
          duration: 1.15,
          ease: 'sine.inOut',
          stagger: { each: 0.11, repeat: -1, yoyo: true },
        }),
      )
    }

    const fades = qa('[data-stage-fade]')
    if (fades.length) {
      anims.push(
        gsap.fromTo(
          fades,
          { y: 7, opacity: 0.45 },
          {
            y: -3,
            opacity: 1,
            duration: 1.25,
            ease: 'sine.inOut',
            stagger: { each: 0.16, repeat: -1, yoyo: true },
          },
        ),
      )
    }
    return observeMotion(scope, anims)
  })

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    >
      {demo?.slug === 'glass-bubble' ? (
        <GlassBubbleCardPoster showHint={false} />
      ) : demo?.slug === 'image-accordion' ? (
        <ImageAccordionCardPoster showHint={false} />
      ) : demo?.slug === 'stone-skip' ? (
        <StoneSkipCardPoster showHint={false} />
      ) : demo?.slug === 'stacked-bars' ? (
        <StackedBarsCardPoster showHint={false} />
      ) : item.slug === 'shimmer-skeleton-block' ? (
        <ShimmerStage />
      ) : item.category === 'tool' ? (
        <ToolStage />
      ) : (
        <FadeListStage />
      )}
    </div>
  )
}
