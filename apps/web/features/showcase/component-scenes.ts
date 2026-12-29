/**
 * Per-component "In Page" showcase definitions for all 30 Luva components.
 * Every component renders inside its own authentic real-world product context
 * (never forced into an unrelated domain page) with an automatic fallback for
 * future registry additions.
 */
import { isAudioDemoSlug } from '../audio/ambient-engine'

export type SceneLayout = 'hero-split' | 'app-workspace' | 'focused-panel' | 'media-stage'

export interface ComponentSceneConfig {
  readonly slug: string
  readonly layout: SceneLayout
  readonly mockDomain: string
  readonly brand: string
  readonly hasAudio?: boolean
  /** Optional sibling component only when both genuinely belong on the same screen. */
  readonly companionSlug?: string
}

export const COMPONENT_SCENES: readonly ComponentSceneConfig[] = [
  // Hero / Product Landing pages
  {
    slug: 'sand-earth-globe',
    layout: 'hero-split',
    mockDomain: 'edge.luva.cloud/network',
    brand: 'Luva Cloud',
  },
  {
    slug: 'fluid-ink-ribbon',
    layout: 'hero-split',
    mockDomain: 'atelier.luva.studio',
    brand: 'Luva Atelier',
  },
  {
    slug: 'still-pond-ripple',
    layout: 'hero-split',
    mockDomain: 'calm.luva.space',
    brand: 'Luva Space',
  },
  {
    slug: 'glyph-morph-cube',
    layout: 'hero-split',
    mockDomain: 'compute.luva.ai',
    brand: 'Luva Compute',
  },
  {
    slug: 'glass-bubble',
    layout: 'hero-split',
    mockDomain: 'optics.luva.design',
    brand: 'Luva Optics',
  },
  {
    slug: 'stone-skip',
    layout: 'hero-split',
    mockDomain: 'play.luva.studio',
    brand: 'Luva Play',
  },
  {
    slug: 'metallic-card',
    layout: 'hero-split',
    mockDomain: 'private.luva-bank.vn/card',
    brand: 'Luva Private',
  },
  {
    slug: 'vernier-ruler',
    layout: 'hero-split',
    mockDomain: 'camera.luva.gear/m11',
    brand: 'Luva Optics Gear',
  },

  // Real Web App Workspaces
  {
    slug: 'vietqr-transfer-pad',
    layout: 'app-workspace',
    mockDomain: 'app.luva-bank.vn/transfer',
    brand: 'Luva Bank',
    companionSlug: 'balance-vault-card',
  },
  {
    slug: 'balance-vault-card',
    layout: 'app-workspace',
    mockDomain: 'app.luva-bank.vn/accounts',
    brand: 'Luva Bank',
    companionSlug: 'vietqr-transfer-pad',
  },
  {
    slug: 'market-candle-chart',
    layout: 'app-workspace',
    mockDomain: 'markets.luva.vn/LUVA-USD',
    brand: 'Luva Markets',
    companionSlug: 'live-order-book',
  },
  {
    slug: 'live-order-book',
    layout: 'app-workspace',
    mockDomain: 'exchange.luva.vn/orderbook',
    brand: 'Luva Markets',
    companionSlug: 'market-candle-chart',
  },
  {
    slug: 'stacked-bars',
    layout: 'app-workspace',
    mockDomain: 'analytics.luva.app/revenue',
    brand: 'Luva Analytics',
  },
  {
    slug: 'spring-file-stack',
    layout: 'app-workspace',
    mockDomain: 'drive.luva.work/clients',
    brand: 'Luva Drive',
  },
  {
    slug: 'manga-spread-reader',
    layout: 'app-workspace',
    mockDomain: 'reader.luva-comics.vn/ch-42',
    brand: 'Luva Reader',
  },
  {
    slug: 'manga-volume-shelf',
    layout: 'app-workspace',
    mockDomain: 'library.luva-comics.vn',
    brand: 'Luva Library',
  },

  // Focused Product Flows (Auth, Checkout, Docs, Preferences)
  {
    slug: 'kinetic-otp-vault',
    layout: 'focused-panel',
    mockDomain: 'auth.luva.dev/verify',
    brand: 'Luva ID',
  },
  {
    slug: 'hold-to-confirm',
    layout: 'focused-panel',
    mockDomain: 'console.luva.dev/settings',
    brand: 'Luva Console',
  },
  {
    slug: 'paper-fold',
    layout: 'focused-panel',
    mockDomain: 'orders.luva.store/8421',
    brand: 'Luva Store',
  },
  {
    slug: 'command-vault',
    layout: 'focused-panel',
    mockDomain: 'docs.luva.dev/quickstart',
    brand: 'Luva Docs',
  },
  {
    slug: 'tactile-controls',
    layout: 'focused-panel',
    mockDomain: 'app.luva.os/preferences',
    brand: 'Luva OS',
  },
  {
    slug: 'sculpted-buttons',
    layout: 'focused-panel',
    mockDomain: 'design.luva.ui/actions',
    brand: 'Luva System',
  },

  // Media, Audio & Editorial Stages
  {
    slug: 'spectrum-audio-player',
    layout: 'media-stage',
    mockDomain: 'listen.luva.fm/now-playing',
    brand: 'Luva FM',
    hasAudio: true,
  },
  {
    slug: 'studio-eq-mixer',
    layout: 'media-stage',
    mockDomain: 'studio.luva.fm/mastering',
    brand: 'Luva Studio',
    hasAudio: true,
  },
  {
    slug: 'tactile-volume-slider',
    layout: 'media-stage',
    mockDomain: 'audio.luva.os/mixer',
    brand: 'Luva Audio OS',
    hasAudio: true,
  },
  {
    slug: 'vinyl-sleeve',
    layout: 'media-stage',
    mockDomain: 'records.luva.fm/shelf',
    brand: 'Luva Records',
    hasAudio: true,
  },
  {
    slug: 'rotary-knob',
    layout: 'media-stage',
    mockDomain: 'synth.luva.fm/analog-1',
    brand: 'Luva Synth',
    hasAudio: true,
  },
  {
    slug: 'image-accordion',
    layout: 'media-stage',
    mockDomain: 'journal.luva.photo/spaces',
    brand: 'Luva Photo',
  },
  {
    slug: 'mono-color-curtain',
    layout: 'media-stage',
    mockDomain: 'studio.luva.photo/grade',
    brand: 'Luva Color Lab',
  },
  {
    slug: 'split-flap',
    layout: 'media-stage',
    mockDomain: 'departures.luva-air.vn',
    brand: 'Luva Terminal',
  },
] as const

const SCENE_BY_SLUG = new Map<string, ComponentSceneConfig>(
  COMPONENT_SCENES.map((scene) => [scene.slug, scene]),
)

export const SHOWCASE_SLUGS: readonly string[] = COMPONENT_SCENES.map((s) => s.slug)

export function getComponentScene(slug: string): ComponentSceneConfig {
  const existing = SCENE_BY_SLUG.get(slug)
  if (existing) return existing
  return {
    slug,
    layout: 'focused-panel',
    mockDomain: `preview.luva.ui/${slug}`,
    brand: 'Luva Preview',
    hasAudio: isAudioDemoSlug(slug),
  }
}

export function getAdjacentShowcaseSlugs(slug: string): { prev: string; next: string } {
  const idx = SHOWCASE_SLUGS.indexOf(slug)
  if (idx < 0) return { prev: SHOWCASE_SLUGS[0] ?? slug, next: SHOWCASE_SLUGS[1] ?? slug }
  const prev = SHOWCASE_SLUGS[(idx - 1 + SHOWCASE_SLUGS.length) % SHOWCASE_SLUGS.length] ?? slug
  const next = SHOWCASE_SLUGS[(idx + 1) % SHOWCASE_SLUGS.length] ?? slug
  return { prev, next }
}
