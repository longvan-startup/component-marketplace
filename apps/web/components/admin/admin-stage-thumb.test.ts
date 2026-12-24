import { describe, expect, test } from 'bun:test'
import { GENERATED_CRAFT_RUNTIME } from '../../features/craft/generated/registry-index'
import { hasRuntimeStage } from './admin-stage-thumb'

describe('hasRuntimeStage', () => {
  test('covers every generated component, so /admin never shows it as a draft', () => {
    const missing = Object.keys(GENERATED_CRAFT_RUNTIME).filter((slug) => !hasRuntimeStage(slug))
    expect(missing).toEqual([])
  })

  test('keeps drafts on the schematic poster', () => {
    expect(hasRuntimeStage('liquid-tab-bar')).toBe(false)
  })
})
