'use client'

import type { CatalogCategory } from '@marketplace/shared'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '../catalog/demo/demo-card-posters'
import {
  CommandVaultPreview,
  PaperFoldPreview,
  SplitFlapPreview,
  VernierRulerPreview,
  VinylSleevePreview,
} from '../catalog/gallery/catalog-stage-previews'
import {
  MarketCandlePreview,
  MetallicCardPreview,
} from '../catalog/gallery/catalog-stage-pro-previews'

const KNOWN_RUNTIME_SLUGS = new Set([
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

const UPPER_WEIGHTED_SLUGS = new Set([
  'vinyl-sleeve',
  'vernier-ruler',
  'paper-fold',
  'command-vault',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
])

export function hasRuntimeStage(slug: string): boolean {
  return KNOWN_RUNTIME_SLUGS.has(slug)
}

/* Renders an authentic miniature visual specimen of any Luva UI component.
   Uses static posters (zero infinite animations) framed cleanly at xs/sm/md. */
export function AdminStageThumb({
  slug,
  category,
  size = 'sm',
  className = '',
}: {
  slug: string
  category?: CatalogCategory
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  if (size === 'md') {
    const upper = UPPER_WEIGHTED_SLUGS.has(slug)
    return (
      <div aria-hidden="true" className={`relative overflow-hidden bg-zinc-950 ${className}`}>
        <div
          className={
            upper
              ? 'pointer-events-none absolute inset-x-0 -bottom-16 -top-1'
              : 'pointer-events-none absolute inset-0'
          }
        >
          {renderPoster(slug, category)}
        </div>
      </div>
    )
  }

  const box = size === 'xs' ? 'h-7 w-11 rounded-[5px]' : 'h-11 w-[68px] rounded-md'
  const scale = size === 'xs' ? 'scale-[0.145]' : 'scale-[0.22]'

  return (
    <span
      aria-hidden="true"
      className={`relative block shrink-0 overflow-hidden border border-border bg-zinc-950 shadow-2xs ${box} ${className}`}
    >
      <span
        className={`pointer-events-none absolute left-1/2 top-1/2 block h-[220px] w-[320px] -translate-x-1/2 -translate-y-1/2 origin-center ${scale}`}
      >
        {renderPoster(slug, category)}
      </span>
    </span>
  )
}

function renderPoster(slug: string, category?: CatalogCategory) {
  switch (slug) {
    case 'glass-bubble':
      return <GlassBubbleCardPoster showHint={false} />
    case 'image-accordion':
      return <ImageAccordionCardPoster showHint={false} />
    case 'stone-skip':
      return <StoneSkipCardPoster showHint={false} />
    case 'stacked-bars':
      return <StackedBarsCardPoster showHint={false} bottomInset="flush" />
    case 'vinyl-sleeve':
      return <VinylSleevePreview />
    case 'vernier-ruler':
      return <VernierRulerPreview />
    case 'paper-fold':
      return <PaperFoldPreview />
    case 'command-vault':
      return <CommandVaultPreview />
    case 'split-flap':
      return <SplitFlapPreview />
    case 'market-candle-chart':
      return <MarketCandlePreview />
    case 'metallic-card':
      return <MetallicCardPreview />
    default:
      return <DraftSchematic slug={slug} category={category} />
  }
}

/* Handcrafted studio schematic posters for draft components so drafts look
   like real works-in-progress on the workbench instead of blank boxes. */
function DraftSchematic({ slug, category }: { slug: string; category?: CatalogCategory }) {
  if (slug === 'liquid-tab-bar') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#121318] p-6">
        <div className="flex items-center gap-2 rounded-lg border border-white/14 bg-[#1a1b22] p-2 shadow-lg">
          <span className="h-7 w-14 rounded-md bg-violet-500/85 shadow-sm" />
          <span className="h-7 w-12 rounded-md bg-white/8" />
          <span className="h-7 w-12 rounded-md bg-white/8" />
        </div>
      </div>
    )
  }
  if (slug === 'orbit-loader') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#111318]">
        <div className="relative flex size-24 items-center justify-center rounded-full border border-dashed border-white/20">
          <span className="size-3 rounded-full bg-emerald-400" />
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-violet-400" />
          <span className="absolute bottom-2 right-1 size-2.5 rounded-full bg-white/75" />
          <span className="absolute bottom-3 left-1.5 size-2 rounded-full bg-white/40" />
        </div>
      </div>
    )
  }
  if (slug === 'palette-extractor') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#141417] p-6">
        <div className="grid w-full max-w-[210px] grid-cols-5 gap-2 rounded-lg border border-white/12 bg-[#1c1c21] p-3">
          {['#7c3aed', '#a78bfa', '#34d399', '#f59e0b', '#e4e4e7'].map((hex) => (
            <span key={hex} className="h-14 rounded-[4px]" style={{ backgroundColor: hex }} />
          ))}
        </div>
      </div>
    )
  }
  const accent =
    category === 'animation'
      ? 'border-emerald-400/50 bg-emerald-400/15'
      : category === 'tool'
        ? 'border-amber-400/50 bg-amber-400/15'
        : 'border-violet-400/50 bg-violet-400/15'
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-[#111216]"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)',
        backgroundSize: '16px 16px',
      }}
    >
      <div className="relative size-16">
        <span className={`absolute bottom-0 left-0 size-7 rounded-[5px] border ${accent}`} />
        <span className={`absolute left-4 top-4 size-7 rounded-[5px] border ${accent}`} />
        <span className={`absolute right-0 top-0 size-7 rounded-[5px] border ${accent}`} />
      </div>
    </div>
  )
}
