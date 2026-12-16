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
}
