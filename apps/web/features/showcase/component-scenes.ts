/**
 * Per-component "In Page" showcase definitions for all 30 catalog components.
 * Each component is placed inside an independent, realistic product brand and
 * bespoke layout archetype (never a generic wireframe or "Luva" brand wrapper).
 */
import type { Locale } from '@marketplace/web-kit/i18n/config'
import type { SceneCopyEntry } from '../../i18n/messages/showcase-scenes-a'
import { isAudioDemoSlug } from '../audio/ambient-engine'
import { GENERATED_WEB_META } from '../craft/generated/registry-index'

export type SceneLayout =
  | 'full-bleed-hero'
  | 'editorial-magazine'
  | 'fintech-app'
  | 'trading-terminal'
  | 'auth-checkout-split'
  | 'dev-docs-landing'
  | 'audio-room'
  | 'reader-transit'

export interface ComponentSceneConfig {
  readonly slug: string
  readonly layout: SceneLayout
  readonly mockDomain: string
  readonly brand: string
  readonly accent: string
  readonly hasAudio?: boolean
}

export const COMPONENT_SCENES: readonly ComponentSceneConfig[] = [
  // Full-Bleed Atmospheric / Sculptural Heroes
  {
    slug: 'fluid-ink-ribbon',
    layout: 'full-bleed-hero',
    mockDomain: 'kuroatelier.co',
    brand: 'Kuro Atelier',
    accent: '#4f6bff',
  },
  {
    slug: 'still-pond-ripple',
    layout: 'full-bleed-hero',
    mockDomain: 'nomaspace.jp',
    brand: 'Nōma Space',
    accent: '#38bdf8',
  },
  {
    slug: 'sand-earth-globe',
    layout: 'full-bleed-hero',
    mockDomain: 'meridian.cloud/edge',
    brand: 'Meridian Cloud',
    accent: '#eab354',
  },
  {
    slug: 'glyph-morph-cube',
    layout: 'full-bleed-hero',
    mockDomain: 'helios.dev',
    brand: 'Helios Compute',
    accent: '#a78bfa',
  },
  {
    slug: 'glass-bubble',
    layout: 'full-bleed-hero',
    mockDomain: 'vetro.design',
    brand: 'Vetro Optics',
    accent: '#e4e4e7',
  },
  {
    slug: 'stone-skip',
    layout: 'full-bleed-hero',
    mockDomain: 'kaze.studio',
    brand: 'Atelier Kaze',
    accent: '#34d399',
  },

  // Editorial Photography & Industrial Spec Journals
  {
    slug: 'mono-color-curtain',
    layout: 'editorial-magazine',
    mockDomain: 'koanjournal.com/issue-14',
    brand: 'Kōan Journal',
    accent: '#d97706',
  },
  {
    slug: 'image-accordion',
    layout: 'editorial-magazine',
    mockDomain: 'monolithpress.org/spaces',
    brand: 'Monolith Press',
    accent: '#71717a',
  },
  {
    slug: 'vernier-ruler',
    layout: 'editorial-magazine',
    mockDomain: 'kogaku.jp/m11-lens',
    brand: 'Kōgaku Optical',
    accent: '#ef4444',
  },

  // Neobank & Private Card Apps
  {
    slug: 'vietqr-transfer-pad',
    layout: 'fintech-app',
    mockDomain: 'app.kovapay.vn/transfer',
    brand: 'Kova Pay',
    accent: '#059669',
  },
  {
    slug: 'balance-vault-card',
    layout: 'fintech-app',
    mockDomain: 'app.kovapay.vn/accounts',
    brand: 'Kova Pay',
    accent: '#7c3aed',
  },
  {
    slug: 'metallic-card',
    layout: 'fintech-app',
    mockDomain: 'vespera.bank/titanium',
    brand: 'Vespera Private',
    accent: '#d4af37',
  },

  // Institutional Market Desk & Analytics
  {
    slug: 'market-candle-chart',
    layout: 'trading-terminal',
    mockDomain: 'trade.apexmarkets.io/chart',
    brand: 'Apex Exchange',
    accent: '#10b981',
  },
  {
    slug: 'live-order-book',
    layout: 'trading-terminal',
    mockDomain: 'trade.apexmarkets.io/depth',
    brand: 'Apex Exchange',
    accent: '#10b981',
  },
  {
    slug: 'stacked-bars',
    layout: 'trading-terminal',
    mockDomain: 'app.pulsefinance.co/revenue',
    brand: 'Pulse Finance',
    accent: '#6366f1',
  },

  // Split-Screen Auth, Checkout, Danger Zone & Client Archive
  {
    slug: 'kinetic-otp-vault',
    layout: 'auth-checkout-split',
    mockDomain: 'auth.keystone.id/verify',
    brand: 'Keystone ID',
    accent: '#10b981',
  },
  {
    slug: 'paper-fold',
    layout: 'auth-checkout-split',
    mockDomain: 'moriobjects.com/orders/8421',
    brand: 'Mori Objects',
    accent: '#a8a29e',
  },
  {
    slug: 'hold-to-confirm',
    layout: 'auth-checkout-split',
    mockDomain: 'dash.northstar.sh/settings',
    brand: 'Northstar Cloud',
    accent: '#e11d48',
  },
  {
    slug: 'spring-file-stack',
    layout: 'auth-checkout-split',
    mockDomain: 'workspace.archivestudio.co',
    brand: 'Archive Studio',
    accent: '#8b5cf6',
  },

  // Developer SDK & Design System Landings
  {
    slug: 'command-vault',
    layout: 'dev-docs-landing',
    mockDomain: 'forge.build/quickstart',
    brand: 'Forge CLI',
    accent: '#a78bfa',
  },
  {
    slug: 'tactile-controls',
    layout: 'dev-docs-landing',
    mockDomain: 'forma.systems/preferences',
    brand: 'Forma OS',
    accent: '#f97316',
  },
  {
    slug: 'sculpted-buttons',
    layout: 'dev-docs-landing',
    mockDomain: 'cinder.design/actions',
    brand: 'Cinder UI',
    accent: '#7c3aed',
  },

  // Listening Room & Mastering Studios
  {
    slug: 'spectrum-audio-player',
    layout: 'audio-room',
    mockDomain: 'listen.ondafm.co/session-09',
    brand: 'Onda FM',
    accent: '#8b5cf6',
    hasAudio: true,
  },
  {
    slug: 'studio-eq-mixer',
    layout: 'audio-room',
    mockDomain: 'studio.klang.audio/rack',
    brand: 'Klang Mastering',
    accent: '#f59e0b',
    hasAudio: true,
  },
  {
    slug: 'tactile-volume-slider',
    layout: 'audio-room',
    mockDomain: 'audio.forma.systems/output',
    brand: 'Forma Audio',
    accent: '#22c55e',
    hasAudio: true,
  },
  {
    slug: 'vinyl-sleeve',
    layout: 'audio-room',
    mockDomain: 'hanarecords.jp/listening',
    brand: 'Hana Records',
    accent: '#ef4444',
    hasAudio: true,
  },
  {
    slug: 'rotary-knob',
    layout: 'audio-room',
    mockDomain: 'modulo.audio/analog-1',
    brand: 'Modulo Synth',
    accent: '#f97316',
    hasAudio: true,
  },

  // Digital Comic Press & Airport Departure Board
  {
    slug: 'manga-spread-reader',
    layout: 'reader-transit',
    mockDomain: 'sorapress.jp/star-hunter/42',
    brand: 'Sora Press',
    accent: '#8b5cf6',
  },
  {
    slug: 'manga-volume-shelf',
    layout: 'reader-transit',
    mockDomain: 'sorapress.jp/library',
    brand: 'Sora Press',
    accent: '#8b5cf6',
  },
  {
    slug: 'split-flap',
    layout: 'reader-transit',
    mockDomain: 'board.solariair.aero/t2',
    brand: 'Solari Air',
    accent: '#f59e0b',
  },
] as const

const SCENE_BY_SLUG = new Map<string, ComponentSceneConfig>(
  COMPONENT_SCENES.map((scene) => [scene.slug, scene]),
)

const GENERATED_SHOWCASE_SLUGS = Object.keys(GENERATED_WEB_META).filter(
  (slug) => Boolean(GENERATED_WEB_META[slug]?.showcase) && !SCENE_BY_SLUG.has(slug),
)

export const SHOWCASE_SLUGS: readonly string[] = [
  ...COMPONENT_SCENES.map((s) => s.slug),
  ...GENERATED_SHOWCASE_SLUGS,
]

export function getComponentScene(slug: string): ComponentSceneConfig {
  const metaShowcase = GENERATED_WEB_META[slug]?.showcase
  if (metaShowcase) {
    return {
      slug,
      layout: metaShowcase.layout,
      mockDomain: metaShowcase.mockDomain,
      brand: metaShowcase.brand,
      accent: metaShowcase.accent,
      hasAudio: metaShowcase.hasAudio ?? isAudioDemoSlug(slug),
    }
  }
  const existing = SCENE_BY_SLUG.get(slug)
  if (existing) return existing
  return {
    slug,
    layout: 'dev-docs-landing',
    mockDomain: `studio.example.co/${slug}`,
    brand: 'Studio Demo',
    accent: '#7c3aed',
    hasAudio: isAudioDemoSlug(slug),
  }
}

export function getGeneratedSceneCopy(slug: string, locale: Locale): SceneCopyEntry | undefined {
  return GENERATED_WEB_META[slug]?.showcase?.copy[locale]
}

export function getAdjacentShowcaseSlugs(slug: string): { prev: string; next: string } {
  const idx = SHOWCASE_SLUGS.indexOf(slug)
  if (idx < 0) return { prev: SHOWCASE_SLUGS[0] ?? slug, next: SHOWCASE_SLUGS[1] ?? slug }
  const prev = SHOWCASE_SLUGS[(idx - 1 + SHOWCASE_SLUGS.length) % SHOWCASE_SLUGS.length] ?? slug
  const next = SHOWCASE_SLUGS[(idx + 1) % SHOWCASE_SLUGS.length] ?? slug
  return { prev, next }
}
