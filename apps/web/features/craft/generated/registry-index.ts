// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`
import type { ComponentType } from 'react'
import {
  GENERATED_CRAFT_LABELS,
  GENERATED_WEB_META,
  type GeneratedWebMetaEntry,
} from '../../../i18n/messages/craft/generated-labels'

export { GENERATED_WEB_META, type GeneratedWebMetaEntry }

export interface GeneratedRuntimeEntry {
  loader: () => Promise<ComponentType<Record<string, unknown>>>
  defaultProps: Record<string, number | string>
  autoplay?: { everyMs: number }
  frame?: { maxWidth: 'lg' | 'xl' | '2xl' }
  labels?: { vi: Record<string, string>; en: Record<string, string> }
}

export const GENERATED_REGISTRY_SLUGS = [
  'image-accordion',
  'stone-skip',
  'stacked-bars',
  'glass-bubble',
  'vernier-ruler',
  'paper-fold',
  'vinyl-sleeve',
  'command-vault',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
  'hold-to-confirm',
  'spring-file-stack',
  'fluid-ink-ribbon',
  'mono-color-curtain',
  'kinetic-otp-vault',
  'tactile-controls',
  'sculpted-buttons',
  'vietqr-transfer-pad',
  'balance-vault-card',
  'manga-spread-reader',
  'tactile-volume-slider',
  'spectrum-audio-player',
  'pixel-ripple-grid',
  'manga-volume-shelf',
  'pixel-matrix-board',
  'pixel-retro-controls',
  'pixel-slide-stream',
] as const

export const GENERATED_CRAFT_RUNTIME: Record<string, GeneratedRuntimeEntry> = {
  'hold-to-confirm': {
    loader: () =>
      import('@marketplace/registry/components/hold-to-confirm/hold-to-confirm').then(
        (mod) => mod.HoldToConfirm as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { holdDuration: 1200 },
    autoplay: { everyMs: 2200 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['hold-to-confirm'],
  },
  'spring-file-stack': {
    loader: () =>
      import('@marketplace/registry/components/spring-file-stack/spring-file-stack').then(
        (mod) => mod.SpringFileStack as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { stackSpread: 13, stackLift: 20 },
    autoplay: { everyMs: 1750 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['spring-file-stack'],
  },
  'fluid-ink-ribbon': {
    loader: () =>
      import('@marketplace/registry/components/fluid-ink-ribbon/fluid-ink-ribbon').then(
        (mod) => mod.FluidInkRibbon as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { flowSpeed: 42, swirl: 62 },
    autoplay: { everyMs: 2400 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['fluid-ink-ribbon'],
  },
  'mono-color-curtain': {
    loader: () =>
      import('@marketplace/registry/components/mono-color-curtain/mono-color-curtain').then(
        (mod) => mod.MonoColorCurtain as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { curtainPos: 50, contrast: 116 },
    autoplay: { everyMs: 1800 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['mono-color-curtain'],
  },
  'kinetic-otp-vault': {
    loader: () =>
      import('@marketplace/registry/components/kinetic-otp-vault/kinetic-otp-vault').then(
        (mod) => mod.KineticOtpVault as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { vaultSpeed: 100 },
    autoplay: { everyMs: 2200 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['kinetic-otp-vault'],
  },
  'tactile-controls': {
    loader: () =>
      import('@marketplace/registry/components/tactile-controls/tactile-controls').then(
        (mod) => mod.TactileControls as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { switchBounce: 16 },
    autoplay: { everyMs: 1200 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['tactile-controls'],
  },
  'sculpted-buttons': {
    loader: () =>
      import('@marketplace/registry/components/sculpted-buttons/sculpted-buttons').then(
        (mod) => mod.SculptedButtons as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { magnetic: 10, travel: 4 },
    autoplay: { everyMs: 1650 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['sculpted-buttons'],
  },
  'vietqr-transfer-pad': {
    loader: () =>
      import('@marketplace/registry/components/vietqr-transfer-pad/vietqr-transfer-pad').then(
        (mod) => mod.VietQrTransferPad as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { initialAmount: 500000, accentTone: 'emerald' },
    autoplay: { everyMs: 2600 },
    frame: { maxWidth: 'lg' },
    labels: GENERATED_CRAFT_LABELS['vietqr-transfer-pad'],
  },
  'balance-vault-card': {
    loader: () =>
      import('@marketplace/registry/components/balance-vault-card/balance-vault-card').then(
        (mod) => mod.BalanceVaultCard as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { scrambleMs: 280 },
    autoplay: { everyMs: 2800 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['balance-vault-card'],
  },
  'manga-spread-reader': {
    loader: () =>
      import('@marketplace/registry/components/manga-spread-reader/manga-spread-reader').then(
        (mod) => mod.MangaSpreadReader as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { turnDurationMs: 420, paperTone: 'dark' },
    autoplay: { everyMs: 2600 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['manga-spread-reader'],
  },
  'tactile-volume-slider': {
    loader: () =>
      import('@marketplace/registry/components/tactile-volume-slider/tactile-volume-slider').then(
        (mod) => mod.TactileVolumeSlider as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { defaultValue: 64, barCount: 24 },
    autoplay: { everyMs: 2200 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['tactile-volume-slider'],
  },
  'spectrum-audio-player': {
    loader: () =>
      import('@marketplace/registry/components/spectrum-audio-player/spectrum-audio-player').then(
        (mod) => mod.AudioSpectrumPlayer as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { barCount: 24, palette: 'amber' },
    autoplay: { everyMs: 450 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['spectrum-audio-player'],
  },
  'pixel-ripple-grid': {
    loader: () =>
      import('@marketplace/registry/components/pixel-ripple-grid/pixel-ripple-grid').then(
        (mod) => mod.PixelRippleGrid as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { cellSize: 20, waveSpeed: 16 },
    autoplay: { everyMs: 2200 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-ripple-grid'],
  },
  'manga-volume-shelf': {
    loader: () =>
      import('@marketplace/registry/components/manga-volume-shelf/manga-volume-shelf').then(
        (mod) => mod.MangaVolumeShelf as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { tiltStrength: 12 },
    autoplay: { everyMs: 2400 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['manga-volume-shelf'],
  },
  'pixel-matrix-board': {
    loader: () =>
      import('@marketplace/registry/components/pixel-matrix-board/pixel-matrix-board').then(
        (mod) => mod.PixelMatrixBoard as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { scrollSpeed: 12 },
    autoplay: { everyMs: 3600 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-matrix-board'],
  },
  'pixel-retro-controls': {
    loader: () =>
      import('@marketplace/registry/components/pixel-retro-controls/pixel-retro-controls').then(
        (mod) => mod.PixelRetroControls as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { initialXp: 40 },
    autoplay: { everyMs: 2600 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-retro-controls'],
  },
  'pixel-slide-stream': {
    loader: () =>
      import('@marketplace/registry/components/pixel-slide-stream/pixel-slide-stream').then(
        (mod) => mod.PixelSlideStream as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { pixelSize: 8, speed: 66 },
    autoplay: { everyMs: 3200 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-slide-stream'],
  },
}
