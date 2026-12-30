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
  'rotary-knob',
  'hold-to-confirm',
  'live-order-book',
  'spring-file-stack',
  'sand-earth-globe',
  'glyph-morph-cube',
  'still-pond-ripple',
  'fluid-ink-ribbon',
  'mono-color-curtain',
  'kinetic-otp-vault',
  'tactile-controls',
  'sculpted-buttons',
  'vietqr-transfer-pad',
  'balance-vault-card',
  'manga-spread-reader',
  'manga-volume-shelf',
  'tactile-volume-slider',
  'studio-eq-mixer',
  'spectrum-audio-player',
  'pixel-dissolve-reveal',
  'pixel-ripple-grid',
  'pixel-matrix-board',
  'pixel-weather-diorama',
  'pixel-retro-controls',
  'pixel-slide-stream',
] as const

export const GENERATED_CRAFT_RUNTIME: Record<string, GeneratedRuntimeEntry> = {
  'rotary-knob': {
    loader: () =>
      import('@marketplace/registry/components/rotary-knob/rotary-knob').then(
        (mod) => mod.RotaryDetentKnob as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { detents: 24, knobSpring: 16 },
    autoplay: { everyMs: 1850 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['rotary-knob'],
  },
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
  'live-order-book': {
    loader: () =>
      import('@marketplace/registry/components/live-order-book/live-order-book').then(
        (mod) => mod.LiveOrderBook as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { tickMs: 550, levels: 6 },
    autoplay: { everyMs: 2800 },
    frame: { maxWidth: 'lg' },
    labels: GENERATED_CRAFT_LABELS['live-order-book'],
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
  'sand-earth-globe': {
    loader: () =>
      import('@marketplace/registry/components/sand-earth-globe/sand-earth-globe').then(
        (mod) => mod.SandEarthGlobe as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { spinSpeed: 18, grainSize: 18 },
    autoplay: { everyMs: 2600 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['sand-earth-globe'],
  },
  'glyph-morph-cube': {
    loader: () =>
      import('@marketplace/registry/components/glyph-morph-cube/glyph-morph-cube').then(
        (mod) => mod.GlyphMorphCube as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { morphRadius: 86, density: 11 },
    autoplay: { everyMs: 110 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['glyph-morph-cube'],
  },
  'still-pond-ripple': {
    loader: () =>
      import('@marketplace/registry/components/still-pond-ripple/still-pond-ripple').then(
        (mod) => mod.StillPondRipple as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { damping: 97, refraction: 18 },
    autoplay: { everyMs: 1250 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['still-pond-ripple'],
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
  'studio-eq-mixer': {
    loader: () =>
      import('@marketplace/registry/components/studio-eq-mixer/studio-eq-mixer').then(
        (mod) => mod.StudioEqMixer as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { qFactor: 1.1, defaultPreset: 'flat' },
    autoplay: { everyMs: 2200 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['studio-eq-mixer'],
  },
  'spectrum-audio-player': {
    loader: () =>
      import('@marketplace/registry/components/spectrum-audio-player/spectrum-audio-player').then(
        (mod) => mod.AudioSpectrumPlayer as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { barCount: 24, palette: 'violet' },
    autoplay: { everyMs: 450 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['spectrum-audio-player'],
  },
  'pixel-dissolve-reveal': {
    loader: () =>
      import('@marketplace/registry/components/pixel-dissolve-reveal/pixel-dissolve-reveal').then(
        (mod) => mod.PixelDissolveReveal as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { pixelSize: 18, durationMs: 680 },
    autoplay: { everyMs: 3200 },
    frame: { maxWidth: '2xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-dissolve-reveal'],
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
  'pixel-weather-diorama': {
    loader: () =>
      import('@marketplace/registry/components/pixel-weather-diorama/pixel-weather-diorama').then(
        (mod) => mod.PixelWeatherDiorama as ComponentType<Record<string, unknown>>,
      ),
    defaultProps: { defaultWeather: 'sunny' },
    autoplay: { everyMs: 3000 },
    frame: { maxWidth: 'xl' },
    labels: GENERATED_CRAFT_LABELS['pixel-weather-diorama'],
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
