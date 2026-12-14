'use client'

/**
 * Full-bleed preview stage for /components and AuthShowcase cards. Pauses
 * looping GSAP animations automatically when scrolled off-screen or hidden.
 */
import { useRef } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '../demo/demo-card-posters'
import {
  CommandVaultPreview,
  PaperFoldPreview,
  SplitFlapPreview,
  VernierRulerPreview,
  VinylSleevePreview,
} from './catalog-stage-previews'
import {
  GenericStagePreview,
  MarketCandlePreview,
  MetallicCardPreview,
} from './catalog-stage-pro-previews'
import {
  WAVE1_STAGE_SLUGS,
  Wave1StagePreview,
  type Wave1StageSlug,
} from './catalog-stage-wave1-previews'

const KNOWN_STAGE_SLUGS = [
  'glass-bubble',
  'image-accordion',
  'stone-skip',
  'stacked-bars',
  'vinyl-sleeve',
  'vernier-ruler',
  'paper-fold',
  'command-vault',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
  ...WAVE1_STAGE_SLUGS,
] as const

export type StageKind = (typeof KNOWN_STAGE_SLUGS)[number] | 'generic'

const STAGE_SET = new Set<string>(KNOWN_STAGE_SLUGS)
const WAVE1_SET = new Set<string>(WAVE1_STAGE_SLUGS)

export function isWave1Stage(kind: StageKind): kind is Wave1StageSlug {
  return WAVE1_SET.has(kind)
}

/** Maps a component slug to its dedicated stage poster, or `'generic'` for
 * components without a custom poster so unknown slugs never impersonate
 * Split-Flap Board. */
export function resolveStageKind(slug: string): StageKind {
  return STAGE_SET.has(slug) ? (slug as (typeof KNOWN_STAGE_SLUGS)[number]) : 'generic'
}

export function CatalogStage({
  item,
  inset = 'overlay',
}: {
  item: CatalogItem
  inset?: 'overlay' | 'flush'
}) {
  const scopeRef = useRef<HTMLDivElement>(null)
  const kind = resolveStageKind(item.slug)

  useGsapScope(scopeRef, ({ gsap, qa, scope }) => {
    const anims: gsap.core.Animation[] = []
    const spins = qa('[data-gal-spin]')
    if (spins.length) {
      anims.push(gsap.to(spins, { rotation: 360, duration: 9, ease: 'none', repeat: -1 }))
    }
    const shimmers = qa('[data-gal-shimmer]')
    if (shimmers.length) {
      anims.push(
        gsap.fromTo(
          shimmers,
          { xPercent: -130, skewX: -18 },
          {
            xPercent: 320,
            duration: 1.8,
            ease: 'power1.inOut',
            repeat: -1,
            repeatDelay: 1.2,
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
    const fades = qa('[data-gal-fade]')
    if (fades.length) {
      anims.push(
        gsap.fromTo(
          fades,
          { y: 2, opacity: 0.82 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'sine.inOut',
            stagger: { each: 0.14, repeat: -1, yoyo: true },
          },
        ),
      )
    }
    return observeMotion(scope, anims)
  })

  return (
    <div ref={scopeRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-zinc-950">
      <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        {kind === 'glass-bubble' ? (
          <GlassBubbleCardPoster showHint={false} />
        ) : kind === 'image-accordion' ? (
          <ImageAccordionCardPoster showHint={false} />
        ) : kind === 'stone-skip' ? (
          <StoneSkipCardPoster showHint={false} />
        ) : kind === 'stacked-bars' ? (
          <StackedBarsCardPoster showHint={false} bottomInset={inset} />
        ) : kind === 'vinyl-sleeve' ? (
          <VinylSleevePreview />
        ) : kind === 'vernier-ruler' ? (
          <VernierRulerPreview />
        ) : kind === 'paper-fold' ? (
          <PaperFoldPreview />
        ) : kind === 'command-vault' ? (
          <CommandVaultPreview />
        ) : kind === 'split-flap' ? (
          <SplitFlapPreview />
        ) : kind === 'market-candle-chart' ? (
          <MarketCandlePreview />
        ) : kind === 'metallic-card' ? (
          <MetallicCardPreview />
        ) : isWave1Stage(kind) ? (
          <Wave1StagePreview slug={kind} />
        ) : (
          <GenericStagePreview item={item} />
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/60 to-transparent" />
    </div>
  )
}
