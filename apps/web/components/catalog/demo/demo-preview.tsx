'use client'

import {
  CommandVaultPreview,
  PaperFoldPreview,
  SplitFlapPreview,
  VernierRulerPreview,
  VinylSleevePreview,
} from '@marketplace/web-kit/catalog/stage/catalog-stage-previews'
import {
  MarketCandlePreview,
  MetallicCardPreview,
} from '@marketplace/web-kit/catalog/stage/catalog-stage-pro-previews'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '@marketplace/web-kit/catalog/stage/demo-card-posters'
import { localizedDemoSrc } from '@marketplace/web-kit/i18n/config'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
/**
 * The live demo area at the top of a card. The demo iframe mounts only while
 * the card is near the viewport and a pool slot is free (see demo-pool.ts).
 * Clicking the area opens the bench, which is loaded on first use.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import { demoFrameSandbox } from '../../../features/demo/demo-bridge'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { acquireDemoSlot, releaseDemoSlot, subscribeDemoSlots } from './demo-pool'

const DemoBench = lazy(() => import('./demo-bench').then((m) => ({ default: m.DemoBench })))
const CARD_POSTER_SLUGS = new Set([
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
])

export function shouldLoadCardDemoIframe(
  slug: string | null,
  inView: boolean,
  reducedMotion: boolean,
): boolean {
  return slug !== null && !CARD_POSTER_SLUGS.has(slug) && inView && !reducedMotion
}

export function DemoPreview({
  demo,
  item,
  sourceMode,
}: {
  demo: DemoManifest | null
  item: CatalogItem
  sourceMode: ApiMode
}) {
  const m = useMessages().demo
  const locale = useLocale()
  const containerRef = useRef<HTMLDivElement>(null)
  const [slot] = useState(() => Symbol('demo-slot'))
  const [inView, setInView] = useState(false)
  const [live, setLive] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)

  /* The bench unmounts as soon as it closes, so focus goes back to the card's
     opener by hand. */
  const closeBench = () => {
    setOpen(false)
    requestAnimationFrame(() => openerRef.current?.focus())
  }

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const element = containerRef.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { rootMargin: '200px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!shouldLoadCardDemoIframe(demo?.slug ?? null, inView, reducedMotion)) {
      setLive(false)
      return
    }
    /* Take a slot now, or wait for one to be freed by another card. */
    let unsubscribe = () => {}
    const tryAcquire = () => {
      if (!acquireDemoSlot(slot)) return false
      unsubscribe()
      setLive(true)
      return true
    }
    if (!tryAcquire()) unsubscribe = subscribeDemoSlots(() => void tryAcquire())
    return () => {
      unsubscribe()
      releaseDemoSlot(slot)
      setLive(false)
    }
  }, [demo, inView, reducedMotion, slot])

  return (
    <>
      <div ref={containerRef} className="relative h-48 overflow-hidden bg-muted">
        {!demo ? (
          <span className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {m.none}
          </span>
        ) : demo.slug === 'glass-bubble' ? (
          <GlassBubbleCardPoster />
        ) : demo.slug === 'image-accordion' ? (
          <ImageAccordionCardPoster />
        ) : demo.slug === 'stone-skip' ? (
          <StoneSkipCardPoster />
        ) : demo.slug === 'stacked-bars' ? (
          <StackedBarsCardPoster />
        ) : demo.slug === 'vinyl-sleeve' ? (
          <VinylSleevePreview />
        ) : demo.slug === 'vernier-ruler' ? (
          <VernierRulerPreview />
        ) : demo.slug === 'paper-fold' ? (
          <PaperFoldPreview />
        ) : demo.slug === 'command-vault' ? (
          <CommandVaultPreview />
        ) : demo.slug === 'split-flap' ? (
          <SplitFlapPreview />
        ) : demo.slug === 'market-candle-chart' ? (
          <MarketCandlePreview />
        ) : demo.slug === 'metallic-card' ? (
          <MetallicCardPreview />
        ) : live ? (
          <iframe
            src={localizedDemoSrc(demo.src, locale)}
            title={m.frameTitle(item.name)}
            sandbox={demoFrameSandbox()}
            tabIndex={-1}
            className="h-full w-full border-0"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-muted-foreground">
            {reducedMotion ? m.pausedForMotion : m.tapToView}
          </span>
        )}
      </div>
      {/* Covers the whole card (the card is its positioned parent), so a click
          anywhere on it opens the popup. */}
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={m.open(item.name)}
        className="absolute inset-0 z-10 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
      {open ? (
        <Suspense fallback={null}>
          <DemoBench
            demo={demo}
            item={item}
            sourceMode={sourceMode}
            originRef={openerRef}
            onClose={closeBench}
          />
        </Suspense>
      ) : null}
    </>
  )
}
