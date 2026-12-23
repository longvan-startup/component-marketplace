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
}
