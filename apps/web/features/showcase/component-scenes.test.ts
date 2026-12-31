import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { showcase } from '../../i18n/messages/showcase'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { GENERATED_REGISTRY_SLUGS } from '../craft/generated/registry-index'
import {
  getAdjacentShowcaseSlugs,
  getComponentScene,
  getGeneratedSceneCopy,
  SHOWCASE_SLUGS,
} from './component-scenes'

describe('per-component showcase scenes & real preview sync', () => {
  test('every catalog component has its own independent-brand scene and VI/EN copy', () => {
    // Components from luva-pro are in the mocks, but not in this repository's registry.
    const isHere = (slug: string) => GENERATED_REGISTRY_SLUGS.some((entry) => entry === slug)
    const mockSlugs = MOCK_COMPONENTS.map((item) => item.slug)
    expect(mockSlugs.filter((slug) => isHere(slug) && !SHOWCASE_SLUGS.includes(slug))).toEqual([])
    expect(SHOWCASE_SLUGS.filter((slug) => !mockSlugs.includes(slug))).toEqual([])

    for (const item of MOCK_COMPONENTS) {
      const scene = getComponentScene(item.slug)
      expect(scene.slug).toBe(item.slug)
      expect(scene.mockDomain.length).toBeGreaterThan(5)
      expect(
        scene.brand.toLowerCase().startsWith('luva'),
        `Showcase brand for "${item.slug}" should be an independent product brand, not "${scene.brand}"`,
      ).toBe(false)
      // The copy of a component from luva-pro ships in its private meta.json.
      if (!isHere(item.slug)) continue
      expect(
        getGeneratedSceneCopy(item.slug, 'vi') ?? showcase.vi.scenes[item.slug],
        `Missing VI scene copy for ${item.slug}`,
      ).toBeDefined()
      expect(
        getGeneratedSceneCopy(item.slug, 'en') ?? showcase.en.scenes[item.slug],
        `Missing EN scene copy for ${item.slug}`,
      ).toBeDefined()
    }
  })

  test('every registered component has a real captured WebP preview matching its runtime', () => {
    for (const slug of GENERATED_REGISTRY_SLUGS) {
      const previewUrl = new URL(`../../public/previews/${slug}.webp`, import.meta.url)
      expect(
        existsSync(previewUrl),
        `Missing real captured preview apps/web/public/previews/${slug}.webp — run "bun run previews:capture -- http://localhost:3000 --only=${slug}"`,
      ).toBe(true)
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
