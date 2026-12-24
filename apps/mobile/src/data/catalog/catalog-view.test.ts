import { describe, expect, test } from 'bun:test'

import { MOBILE_CATALOG_FIXTURES } from './catalog-fixtures'
import {
  BATCH_STEP,
  collectTags,
  componentShareUrl,
  DEFAULT_CATALOG_FILTER,
  deriveCatalogView,
  initialLimit,
  slideDirection,
} from './catalog-view'

const items = MOBILE_CATALOG_FIXTURES

describe('deriveCatalogView', () => {
  test('puts Free before Pro and counts every category', () => {
    const { visible, counts } = deriveCatalogView(items, DEFAULT_CATALOG_FILTER, [])
    const firstPro = visible.findIndex((item) => item.accessTier === 'pro')
    expect(visible.slice(firstPro).every((item) => item.accessTier === 'pro')).toBe(true)
    expect(counts.all).toBe(items.length)
    expect(counts.animation + counts['react-component'] + counts.tool).toBe(items.length)
  })

  test('category narrows the list but not the counts', () => {
    const { visible, counts } = deriveCatalogView(
      items,
      { ...DEFAULT_CATALOG_FILTER, category: 'tool' },
      [],
    )
    expect(visible.every((item) => item.category === 'tool')).toBe(true)
    expect(counts.all).toBe(items.length)
  })

  test('saved, tier and initials search', () => {
    const saved = deriveCatalogView(items, { ...DEFAULT_CATALOG_FILTER, savedOnly: true }, [
      'glass-bubble',
    ])
    expect(saved.visible.map((item) => item.slug)).toEqual(['glass-bubble'])
    const free = deriveCatalogView(items, { ...DEFAULT_CATALOG_FILTER, tier: 'free' }, [])
    expect(free.visible.every((item) => item.accessTier === 'free')).toBe(true)
    const found = deriveCatalogView(items, { ...DEFAULT_CATALOG_FILTER, q: 'gb' }, [])
    expect(found.visible[0]?.slug).toBe('glass-bubble')
  })
})

test('the first batch stops before Pro', () => {
  const { visible } = deriveCatalogView(items, DEFAULT_CATALOG_FILTER, [])
  const limit = initialLimit(visible, DEFAULT_CATALOG_FILTER)
  expect(limit).toBeLessThanOrEqual(BATCH_STEP)
  expect(visible.slice(0, limit).every((item) => item.accessTier !== 'pro')).toBe(true)
  expect(initialLimit(visible, { ...DEFAULT_CATALOG_FILTER, tier: 'pro' })).toBe(BATCH_STEP)
})

test('tags are tallied, share links are clean, direction follows the order', () => {
  const tags = collectTags(items)
  expect(tags.length).toBeLessThanOrEqual(14)
  expect(tags[0]?.count ?? 0).toBeGreaterThanOrEqual(tags.at(-1)?.count ?? 0)
  expect(componentShareUrl('https://x.test/', 'glass-bubble')).toBe(
    'https://x.test/components?open=glass-bubble',
  )
  expect(slideDirection(['a', 'b'], 'b', 'a')).toBe(-1)
})
