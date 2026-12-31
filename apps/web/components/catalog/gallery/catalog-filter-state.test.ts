import { describe, expect, test } from 'bun:test'
import { parseOpenSlug } from '../../../features/catalog/catalog-open'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import {
  buildCatalogUrl,
  collectCatalogTags,
  componentShareUrl,
  deriveCatalogView,
  initialCatalogLimit,
} from './catalog-filter-state'

describe('deriveCatalogView', () => {
  const freeItems = MOCK_COMPONENTS.filter((i) => i.accessTier === 'free')
  const proItems = MOCK_COMPONENTS.filter((i) => i.accessTier === 'pro')

  test('orders Free components before Pro and starts the reveal veil right before Pro', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, { query: '', tier: 'all' })
    const firstProIndex = view.visibleItems.findIndex((i) => i.accessTier === 'pro')
    expect(firstProIndex).toBe(freeItems.length)
    expect(view.visibleItems.slice(0, firstProIndex).every((i) => i.accessTier === 'free')).toBe(
      true,
    )
    expect(view.visibleItems.slice(firstProIndex).every((i) => i.accessTier === 'pro')).toBe(true)
    expect(initialCatalogLimit(view.visibleItems, 'all', '', 4)).toBe(4)
    expect(initialCatalogLimit(view.visibleItems, 'pro', '', 8)).toBe(8)
  })

  test('keeps category counts and visible items synchronized when filtering by Pro tier', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, { query: '', tier: 'pro' })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(proItems.map((i) => i.slug))
    expect(view.counts).toEqual({
      all: proItems.length,
      animation: proItems.filter((i) => i.category === 'animation').length,
      'react-component': proItems.filter((i) => i.category === 'react-component').length,
      tool: proItems.filter((i) => i.category === 'tool').length,
    })
  })

  test('keeps category counts synchronized when filtering by Free tier and category', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      tier: 'free',
      category: 'react-component',
    })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(
      freeItems.filter((i) => i.category === 'react-component').map((i) => i.slug),
    )
    expect(view.counts).toEqual({
      all: freeItems.length,
      animation: freeItems.filter((i) => i.category === 'animation').length,
      'react-component': freeItems.filter((i) => i.category === 'react-component').length,
      tool: freeItems.filter((i) => i.category === 'tool').length,
    })
  })

  test('filters by query keyword and updates all counts consistently', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, { query: 'image', tier: 'all' })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(['image-accordion'])
    expect(view.counts).toEqual({
      all: 1,
      animation: 1,
      'react-component': 0,
      tool: 0,
    })

    const initialsView = deriveCatalogView(MOCK_COMPONENTS, { query: 'ia', tier: 'all' })
    expect(initialsView.visibleItems[0]?.slug).toBe('image-accordion')
    expect(initialsView.counts.all).toBe(initialsView.visibleItems.length)
  })

  test('builds clean catalog URLs without empty parameters', () => {
    expect(buildCatalogUrl('', undefined)).toBe('/components')
    expect(buildCatalogUrl('  image  ', 'animation')).toBe('/components?q=image&category=animation')
  })

  test('keeps the open component in the URL and drops it when closed', () => {
    expect(buildCatalogUrl('', undefined, 'metallic-card')).toBe('/components?open=metallic-card')
    expect(buildCatalogUrl('glass', 'animation', 'glass-bubble')).toBe(
      '/components?q=glass&category=animation&open=glass-bubble',
    )
    expect(buildCatalogUrl('glass', 'animation', undefined)).toBe(
      '/components?q=glass&category=animation',
    )
  })

  test('opens only a slug that exists in the catalog', () => {
    const items = [{ slug: 'market-candle-chart' }, { slug: 'glass-bubble' }]
    expect(parseOpenSlug('market-candle-chart', items)).toBe('market-candle-chart')
    expect(parseOpenSlug('missing-slug', items)).toBeUndefined()
    expect(parseOpenSlug('Glass Bubble', items)).toBeUndefined()
    expect(parseOpenSlug(['glass-bubble', 'x'], items)).toBeUndefined()
    expect(parseOpenSlug(undefined, items)).toBeUndefined()
  })

  test('filters by saved favorites toggle and combines cleanly with tier/category filters', () => {
    const saved = new Set(['stone-skip', 'metallic-card'])
    const view = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      tier: 'all',
      savedOnly: true,
      savedSlugs: saved,
    })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(['stone-skip', 'metallic-card'])
    expect(view.counts).toEqual({
      all: 2,
      animation: 2,
      'react-component': 0,
      tool: 0,
    })

    const savedPro = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      tier: 'pro',
      savedOnly: true,
      savedSlugs: saved,
    })
    expect(savedPro.visibleItems.map((i) => i.slug)).toEqual(['metallic-card'])
  })

  test('filters by tag case-insensitively and combines cleanly with category, query, and URL sync', () => {
    const tags = collectCatalogTags(MOCK_COMPONENTS, 6)
    expect(tags.length).toBe(6)
    expect((tags[0]?.count ?? 0) >= (tags[1]?.count ?? 0)).toBe(true)

    const byTag = deriveCatalogView(MOCK_COMPONENTS, { query: '', tag: 'PHYSICS', tier: 'all' })
    expect(byTag.visibleItems.length).toBeGreaterThan(0)
    expect(
      byTag.visibleItems.every((item) => item.tags.some((t) => t.toLowerCase() === 'physics')),
    ).toBe(true)
    expect(byTag.counts.all).toBe(byTag.visibleItems.length)

    const combined = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      category: 'animation',
      tag: 'odometer',
      tier: 'all',
    })
    expect(combined.visibleItems.map((item) => item.slug)).toEqual(['vernier-ruler'])
    expect(buildCatalogUrl('ruler', 'animation', undefined, 'Odometer')).toBe(
      '/components?q=ruler&category=animation&tag=odometer',
    )
    expect(buildCatalogUrl('', undefined, 'vernier-ruler', 'odometer')).toBe(
      '/components?tag=odometer&open=vernier-ruler',
    )
  })

  test('filters by UI pattern group and keeps URL sync and counts consistent', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      collection: 'media',
      tier: 'all',
    })
    expect(view.visibleItems.length).toBe(view.collectionCounts.media)
    expect(view.visibleItems.some((item) => item.slug === 'spectrum-audio-player')).toBe(true)
    expect(view.visibleItems.some((item) => item.slug === 'studio-eq-mixer')).toBe(true)
    expect(view.counts.all).toBe(view.visibleItems.length)
    expect(buildCatalogUrl('', undefined, undefined, undefined, 'media')).toBe(
      '/components?collection=media',
    )
    expect(buildCatalogUrl('', 'tool', 'studio-eq-mixer', undefined, 'media')).toBe(
      '/components?category=tool&collection=media&open=studio-eq-mixer',
    )
  })

  test('builds a share link without a language prefix', () => {
    expect(componentShareUrl('https://luva.dev', 'metallic-card')).toBe(
      'https://luva.dev/components?open=metallic-card',
    )
    expect(componentShareUrl('http://localhost:3000/', 'split-flap')).toBe(
      'http://localhost:3000/components?open=split-flap',
    )
  })
})
