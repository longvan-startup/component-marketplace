/**
 * Pure client-side catalog filter + synchronized count derivation. Computes
 * matching items and per-category counts from a single catalog fetch so header
 * totals, category tabs, tier pills, and search stay 100% consistent in <1ms.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { searchCatalogItems } from '../../../features/catalog/catalog-search'
import type { CatalogItem } from '../../../features/catalog/catalog-source'

export type TierFilter = 'all' | 'free' | 'pro'
export type CategoryCounts = { all: number } & Record<CatalogCategory, number>

export function deriveCatalogView(
  items: readonly CatalogItem[],
  filters: {
    query: string
    category?: CatalogCategory
    tier: TierFilter
  },
): {
  visibleItems: CatalogItem[]
  counts: CategoryCounts
} {
  const needle = filters.query.trim()
  const byQuery = needle ? searchCatalogItems(items, needle) : [...items]
  const byTier =
    filters.tier === 'all' ? byQuery : byQuery.filter((item) => item.accessTier === filters.tier)

  const counts: CategoryCounts = {
    all: byTier.length,
    animation: 0,
    'react-component': 0,
    tool: 0,
  }
  for (const item of byTier) {
    counts[item.category] += 1
  }

  const visibleItems = filters.category
    ? byTier.filter((item) => item.category === filters.category)
    : byTier

  return { visibleItems, counts }
}

export function buildCatalogUrl(query: string, category?: CatalogCategory): string {
  const params = new URLSearchParams()
  const trimmed = query.trim()
  if (trimmed) params.set('q', trimmed)
  if (category) params.set('category', category)
  const qs = params.toString()
  return qs ? `/components?${qs}` : '/components'
}
