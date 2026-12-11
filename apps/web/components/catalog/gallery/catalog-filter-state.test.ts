import { describe, expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { buildCatalogUrl, deriveCatalogView } from './catalog-filter-state'

describe('deriveCatalogView', () => {
  test('keeps category counts and visible items synchronized when filtering by Pro tier', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, { query: '', tier: 'pro' })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(['glass-bubble'])
    expect(view.counts).toEqual({
      all: 1,
      animation: 1,
      'react-component': 0,
      tool: 0,
    })
  })

  test('keeps category counts synchronized when filtering by Free tier and category', () => {
    const view = deriveCatalogView(MOCK_COMPONENTS, {
      query: '',
      tier: 'free',
      category: 'react-component',
    })
    expect(view.visibleItems.map((i) => i.slug)).toEqual(['stacked-bars'])
    expect(view.counts).toEqual({
      all: 3,
      animation: 2,
      'react-component': 1,
      tool: 0,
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
})
