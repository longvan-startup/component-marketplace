'use client'

/**
 * Full-bleed dark-studio preview stage for /components cards. Pauses looping
 * GSAP animations automatically when scrolled off-screen or in a hidden tab.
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
  BadgeRowPreview,
  CopySlugPreview,
  FadeListPreview,
  ShimmerPreview,
  VersionDiffPreview,
} from './catalog-stage-previews'

export function CatalogStage({
  item,
  inset = 'overlay',
}: {
  item: CatalogItem
  inset?: 'overlay' | 'flush'
}) {
  const scopeRef = useRef<HTMLDivElement>(null)

  useGsapScope(scopeRef, ({ gsap, qa, scope }) => {
    const anims: gsap.core.Animation[] = []
    const shimmers = qa('[data-gal-shimmer]')
    if (shimmers.length) {
      anims.push(
        gsap.fromTo(
          shimmers,
          { xPercent: -130, skewX: -18 },
          {
            xPercent: 320,
            duration: 1.65,
            ease: 'power1.inOut',
            stagger: 0.16,
            repeat: -1,
            repeatDelay: 0.5,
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
          { y: 5, opacity: 0.6 },
          {
            y: -3,
            opacity: 1,
            duration: 1.2,
            ease: 'sine.inOut',
            stagger: { each: 0.18, repeat: -1, yoyo: true },
          },
        ),
      )
    }
    const pulses = qa('[data-gal-pulse]')
    if (pulses.length) {
      anims.push(
        gsap.to(pulses, {
          scale: 1.12,
          duration: 0.9,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        }),
      )
    }
    return observeMotion(scope, anims)
  })

  return (
    <div ref={scopeRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-zinc-950">
      <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        {item.slug === 'glass-bubble' ? (
          <GlassBubbleCardPoster showHint={false} />
        ) : item.slug === 'image-accordion' ? (
          <ImageAccordionCardPoster showHint={false} />
        ) : item.slug === 'stone-skip' ? (
          <StoneSkipCardPoster showHint={false} />
        ) : item.slug === 'stacked-bars' ? (
          <StackedBarsCardPoster showHint={false} bottomInset={inset} />
        ) : item.slug === 'shimmer-skeleton-block' ? (
          <ShimmerPreview />
        ) : item.slug === 'badge-row' ? (
          <BadgeRowPreview />
        ) : item.slug === 'copyable-slug-field' ? (
          <CopySlugPreview />
        ) : item.slug === 'version-diff-previewer' ? (
          <VersionDiffPreview />
        ) : (
          <FadeListPreview />
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/60 to-transparent" />
    </div>
  )
}
