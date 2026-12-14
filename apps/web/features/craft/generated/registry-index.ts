// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`
import type { RegistryWebMeta } from '@marketplace/registry'
import type { ComponentType } from 'react'

export interface GeneratedRuntimeEntry {
  loader: () => Promise<ComponentType<Record<string, unknown>>>
  defaultProps: Record<string, number | string>
}

export interface GeneratedWebMetaEntry extends RegistryWebMeta {
  name: string
  category: 'animation' | 'react-component' | 'tool'
  accessTier: 'free' | 'pro'
  tags: string[]
  latestVersion: string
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
] as const

export const GENERATED_CRAFT_RUNTIME: Record<string, GeneratedRuntimeEntry> = {}

export const GENERATED_WEB_META: Record<string, GeneratedWebMetaEntry> = {}
