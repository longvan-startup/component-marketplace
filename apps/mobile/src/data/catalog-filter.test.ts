import { describe, expect, test } from 'bun:test'

import {
  buildCliInstallCommand,
  DEFAULT_CATALOG_FILTER,
  filterCatalogItems,
  resolveAccessTier,
} from './catalog-filter'
import { MOBILE_CATALOG_FIXTURES } from './catalog-fixtures'

describe('mobile catalog filtering and CLI commands', () => {
  test('fixtures satisfy the shared catalog schema and include free and pro items', () => {
    expect(MOBILE_CATALOG_FIXTURES.length).toBeGreaterThanOrEqual(6)
    expect(MOBILE_CATALOG_FIXTURES.some((item) => resolveAccessTier(item) === 'free')).toBe(true)
    expect(MOBILE_CATALOG_FIXTURES.some((item) => resolveAccessTier(item) === 'pro')).toBe(true)
  })

  test('filters by query, category, and access tier', () => {
    const cliMatches = filterCatalogItems(MOBILE_CATALOG_FIXTURES, {
      ...DEFAULT_CATALOG_FILTER,
      q: 'clipboard',
    })
    expect(cliMatches.map((item) => item.slug)).toEqual(['command-vault'])

    const freeTools = filterCatalogItems(MOBILE_CATALOG_FIXTURES, {
      ...DEFAULT_CATALOG_FILTER,
      category: 'tool',
      tier: 'free',
    })
    expect(freeTools.every((item) => item.category === 'tool' && item.accessTier === 'free')).toBe(
      true,
    )
  })

  test('sorts alphabetically when sort is name', () => {
    const sorted = filterCatalogItems(MOBILE_CATALOG_FIXTURES, {
      ...DEFAULT_CATALOG_FILTER,
      sort: 'name',
    })
    const names = sorted.map((item) => item.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })

  test('builds runner-specific CLI install commands', () => {
    expect(buildCliInstallCommand('image-accordion', 'npx')).toBe('npx luva-ui add image-accordion')
    expect(buildCliInstallCommand('image-accordion', 'bunx')).toBe(
      'bunx luva-ui add image-accordion',
    )
    expect(buildCliInstallCommand('image-accordion', 'pnpm')).toBe(
      'pnpm dlx luva-ui add image-accordion',
    )
  })
})
