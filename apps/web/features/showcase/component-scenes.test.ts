import { describe, expect, test } from 'bun:test'
import { showcase } from '../../i18n/messages/showcase'
import { MOCK_COMPONENTS } from '../../mocks/components'
import {
  COMPONENT_SCENES,
  getAdjacentShowcaseSlugs,
  getComponentScene,
  SHOWCASE_SLUGS,
} from './component-scenes'

describe('per-component showcase scenes', () => {
  test('every catalog component has its own dedicated scene config and VI/EN copy', () => {
    const validSlugs = new Set(MOCK_COMPONENTS.map((item) => item.slug))
    expect(COMPONENT_SCENES.length).toBe(MOCK_COMPONENTS.length)

    for (const item of MOCK_COMPONENTS) {
      const scene = getComponentScene(item.slug)
      expect(scene.slug).toBe(item.slug)
      expect(scene.mockDomain.length).toBeGreaterThan(5)
      expect(showcase.vi.scenes[item.slug], `Missing VI scene copy for ${item.slug}`).toBeDefined()
      expect(showcase.en.scenes[item.slug], `Missing EN scene copy for ${item.slug}`).toBeDefined()
      if (scene.companionSlug) {
        expect(validSlugs.has(scene.companionSlug)).toBe(true)
      }
    }
  })

  test('provides a clean fallback for future registry slugs and cycles prev/next cleanly', () => {
    const fallback = getComponentScene('future-widget-slug')
    expect(fallback.slug).toBe('future-widget-slug')
    expect(fallback.mockDomain).toBe('studio.example.co/future-widget-slug')

    const first = SHOWCASE_SLUGS[0]
    if (!first) throw new Error('Expected at least one showcase slug')
    const adj = getAdjacentShowcaseSlugs(first)
    expect(adj.prev).toBe(SHOWCASE_SLUGS[SHOWCASE_SLUGS.length - 1] ?? first)
    expect(adj.next).toBe(SHOWCASE_SLUGS[1] ?? first)
  })
})
