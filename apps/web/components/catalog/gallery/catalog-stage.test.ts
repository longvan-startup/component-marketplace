import { describe, expect, test } from 'bun:test'
import { resolveStageKind } from './catalog-stage'

describe('resolveStageKind', () => {
  test('maps every custom-staged component slug to its dedicated preview', () => {
    const known = [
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
      'vietqr-transfer-pad',
      'balance-vault-card',
      'manga-spread-reader',
      'manga-volume-shelf',
      'tactile-volume-slider',
      'studio-eq-mixer',
      'spectrum-audio-player',
    ] as const

    for (const slug of known) {
      expect(resolveStageKind(slug)).toBe(slug)
    }
  })

  test('routes unknown and seed slugs to the generic fallback instead of split-flap', () => {
    expect(resolveStageKind('seed-legacy-tool')).toBe('generic')
    expect(resolveStageKind('seed-hero-section')).toBe('generic')
    expect(resolveStageKind('custom-admin-draft')).toBe('generic')
  })
})
