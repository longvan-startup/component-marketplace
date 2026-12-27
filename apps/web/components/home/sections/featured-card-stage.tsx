'use client'

import {
  CommandVaultPreview,
  PaperFoldPreview,
  SplitFlapPreview,
  VernierRulerPreview,
  VinylSleevePreview,
} from '@marketplace/web-kit/catalog/stage/catalog-stage-previews'
import {
  GenericStagePreview,
  MarketCandlePreview,
  MetallicCardPreview,
} from '@marketplace/web-kit/catalog/stage/catalog-stage-pro-previews'
import { Wave1StagePreview } from '@marketplace/web-kit/catalog/stage/catalog-stage-wave1-previews'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '@marketplace/web-kit/catalog/stage/demo-card-posters'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * Animated visual stage inside Home FeaturedCard. Reuses the same bespoke
 * true-material posters as /components and pauses looping GSAP animations
 * automatically when scrolled off-screen or hidden.
 */
import { useRef } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { isWave1Stage, resolveStageKind } from '../../catalog/gallery/catalog-stage'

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
          { xPercent: 320, duration: 1.8, ease: 'power1.inOut', repeat: -1, repeatDelay: 1.2 },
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
    return observeMotion(scope, anims)
  })

  const kind = resolveStageKind(demo?.slug ?? item.slug)

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    >
      {kind === 'glass-bubble' ? (
        <GlassBubbleCardPoster showHint={false} />
      ) : kind === 'image-accordion' ? (
        <ImageAccordionCardPoster showHint={false} />
      ) : kind === 'stone-skip' ? (
        <StoneSkipCardPoster showHint={false} />
      ) : kind === 'stacked-bars' ? (
        <StackedBarsCardPoster showHint={false} />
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
  )
}
