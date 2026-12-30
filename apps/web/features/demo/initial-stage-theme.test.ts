import { afterEach, describe, expect, test } from 'bun:test'
import { GENERATED_WEB_META } from '../craft/generated/registry-index'
import { getInitialStageTheme } from './initial-stage-theme'

const TEMP_SLUG = '__test-light-component__'

afterEach(() => {
  delete GENERATED_WEB_META[TEMP_SLUG]
})

describe('getInitialStageTheme', () => {
  test('prefers the component declared design.previewTheme over document theme', () => {
    GENERATED_WEB_META[TEMP_SLUG] = {
      name: 'Test Light',
      category: 'react-component',
      accessTier: 'free',
      tags: ['test'],
      latestVersion: '1.0.0',
      summary: { en: 'Test', vi: 'Thu nghiem' },
      knobs: [],
      design: {
        archetype: 'warm-paper',
        anchor: 'Printed cotton receipt',
        previewTheme: 'light',
        palette: ['#faf8f2', '#1e2022'],
        surface: 'matte cotton paper',
        typography: 'serif totals',
        signatureDetail: 'perforated tear edge',
      },
    }

    expect(getInitialStageTheme(TEMP_SLUG, 'dark')).toBe('light')
    expect(getInitialStageTheme(TEMP_SLUG, 'light')).toBe('light')
  })

  test('falls back to document theme when no design.previewTheme is declared', () => {
    expect(getInitialStageTheme('unknown-component', 'light')).toBe('light')
    expect(getInitialStageTheme('unknown-component', 'dark')).toBe('dark')
    expect(getInitialStageTheme('unknown-component')).toBe('dark')
  })
})
