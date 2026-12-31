/**
 * Catalog filters of the web page: search ranking, tag tally, Free before Pro,
 * and counts that follow the active filters.
 */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'

import { searchCatalogItems } from './catalog-search'

export type TierFilter = 'all' | 'free' | 'pro'
export type CategoryFilter = CatalogCategory | 'all'
export type CategoryCounts = Record<CategoryFilter, number>
export interface TagEntry {
  tag: string
  count: number
}

export interface CatalogFilterState {
  q: string
  category: CategoryFilter
  tier: TierFilter
  tag: string | null
  savedOnly: boolean
}

export const DEFAULT_CATALOG_FILTER: CatalogFilterState = {
  q: '',
  category: 'all',
  tier: 'all',
  tag: null,
  savedOnly: false,
}
export const CATEGORY_ORDER: readonly CategoryFilter[] = [
  'all',
  'animation',
  'react-component',
  'tool',
]
export const TIER_ORDER: readonly TierFilter[] = ['all', 'free', 'pro']
/** Same as the web on a phone (`use-catalog-batch.ts`). */
export const BATCH_STEP = 4

export function resolveAccessTier(item: CatalogComponent): 'free' | 'pro' {
  return item.accessTier === 'pro' ? 'pro' : 'free'
}

/** Lowercase tags by usage, then by name. */
export function collectTags(items: readonly CatalogComponent[], limit = 14): TagEntry[] {
  const tally = new Map<string, number>()
  for (const item of items) {
    const tags = new Set(item.tags.map((raw) => raw.trim().toLowerCase()).filter(Boolean))
    for (const tag of tags) tally.set(tag, (tally.get(tag) ?? 0) + 1)
  }
  return Array.from(tally, ([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit)
}

function freeBeforePro(items: readonly CatalogComponent[]): CatalogComponent[] {
  return [
    ...items.filter((item) => item.accessTier !== 'pro'),
    ...items.filter((item) => item.accessTier === 'pro'),
  ]
}

/** First batch: `BATCH_STEP` cards, and never from Free into Pro on the first look. */
export function initialLimit(
  visible: readonly CatalogComponent[],
  filter: CatalogFilterState,
): number {
  if (filter.tier !== 'all' || filter.q.trim() || filter.tag) return BATCH_STEP
  const free = visible.filter((item) => item.accessTier !== 'pro').length
  return free > 0 && free < visible.length ? Math.min(free, BATCH_STEP) : BATCH_STEP
}

export function deriveCatalogView(
  items: readonly CatalogComponent[],
  filter: CatalogFilterState,
  savedSlugs: readonly string[],
): { visible: CatalogComponent[]; counts: CategoryCounts } {
  const needle = filter.q.trim()
  const tag = filter.tag?.trim().toLowerCase()
  const found = needle ? searchCatalogItems(items, needle) : freeBeforePro(items)
  const kept = found.filter(
    (item) =>
      (!tag || item.tags.some((entry) => entry.toLowerCase() === tag)) &&
      (!filter.savedOnly || savedSlugs.includes(item.slug)) &&
      (filter.tier === 'all' || item.accessTier === filter.tier),
  )
  const counts: CategoryCounts = {
    all: kept.length,
    animation: 0,
    'react-component': 0,
    tool: 0,
  }
  for (const item of kept) counts[item.category] += 1
  const visible =
    filter.category === 'all' ? kept : kept.filter((item) => item.category === filter.category)
  return { visible, counts }
}

/** 1 when `next` sits after `previous`, so cards slide in from the right. */
export function slideDirection<T>(order: readonly T[], previous: T, next: T): 1 | -1 {
  return order.indexOf(next) >= order.indexOf(previous) ? 1 : -1
}

/** Link that opens the web catalog with this component's popup. */
export function componentShareUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, '')}/components?open=${encodeURIComponent(slug)}`
}
