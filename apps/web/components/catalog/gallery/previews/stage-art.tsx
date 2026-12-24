'use client'

import type { ReactNode } from 'react'
import {
  GlassBubbleCardPoster,
  ImageAccordionCardPoster,
  StackedBarsCardPoster,
  StoneSkipCardPoster,
} from '../../demo/demo-card-posters'
import {
  CommandVaultPreview,
  PaperFoldPreview,
  SplitFlapPreview,
  VernierRulerPreview,
  VinylSleevePreview,
} from '../catalog-stage-previews'
import { MarketCandlePreview, MetallicCardPreview } from '../catalog-stage-pro-previews'
import {
  WAVE1_STAGE_SLUGS,
  Wave1StagePreview,
  type Wave1StageSlug,
} from '../catalog-stage-wave1-previews'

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

const STAGE_PREVIEW_MAP: Record<
  Exclude<StageKind, Wave1StageSlug | 'generic' | 'stacked-bars'>,
  () => ReactNode
> = {
  'glass-bubble': () => <GlassBubbleCardPoster showHint={false} />,
  'image-accordion': () => <ImageAccordionCardPoster showHint={false} />,
  'stone-skip': () => <StoneSkipCardPoster showHint={false} />,
  'vinyl-sleeve': () => <VinylSleevePreview />,
  'vernier-ruler': () => <VernierRulerPreview />,
  'paper-fold': () => <PaperFoldPreview />,
  'command-vault': () => <CommandVaultPreview />,
  'split-flap': () => <SplitFlapPreview />,
  'market-candle-chart': () => <MarketCandlePreview />,
  'metallic-card': () => <MetallicCardPreview />,
}

/** Poster for a slug with its own art; the catalog and /admin both draw from here. */
export function renderStageArt(kind: Exclude<StageKind, 'generic'>, inset: 'overlay' | 'flush') {
  if (isWave1Stage(kind)) return <Wave1StagePreview slug={kind} />
  if (kind === 'stacked-bars') return <StackedBarsCardPoster showHint={false} bottomInset={inset} />
  return STAGE_PREVIEW_MAP[kind]()
}
