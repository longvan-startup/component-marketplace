import type { CatalogCategory, CatalogComponent, CatalogSort } from '@marketplace/shared'

export type AccessTierFilter = 'all' | 'free' | 'pro'
export type CliRunner = 'npx' | 'bunx' | 'pnpm'

export interface CatalogFilterState {
  q: string
  category: CatalogCategory | 'all'
  tier: AccessTierFilter
  sort: CatalogSort
}

export const DEFAULT_CATALOG_FILTER: CatalogFilterState = {
  q: '',
  category: 'all',
  tier: 'all',
  sort: 'newest',
}

const CATEGORY_ORDER: Record<CatalogCategory, number> = {
  animation: 0,
  'react-component': 1,
  tool: 2,
}

export function resolveAccessTier(item: CatalogComponent): 'free' | 'pro' {
  return item.accessTier === 'pro' ? 'pro' : 'free'
}

export function buildCliInstallCommand(slug: string, runner: CliRunner = 'npx'): string {
  const safeSlug = slug.trim()
  if (runner === 'bunx') return `bunx luva-ui add ${safeSlug}`
  if (runner === 'pnpm') return `pnpm dlx luva-ui add ${safeSlug}`
  return `npx luva-ui add ${safeSlug}`
}

export function filterCatalogItems(
  items: readonly CatalogComponent[],
  filter: CatalogFilterState,
): CatalogComponent[] {
  const needle = filter.q.trim().toLowerCase()

  const matched = items.filter((item) => {
    if (filter.category !== 'all' && item.category !== filter.category) {
      return false
    }
    if (filter.tier !== 'all' && resolveAccessTier(item) !== filter.tier) {
      return false
    }
    if (!needle) return true
    const haystack = [item.name, item.slug, item.summary, item.author, ...item.tags]
      .join(' ')
      .toLowerCase()
    return haystack.includes(needle)
  })

  return [...matched].sort((a, b) => {
    if (filter.sort === 'name') {
      return a.name.localeCompare(b.name)
    }
    if (filter.sort === 'popular') {
      const aCount = a.installCount ?? 0
      const bCount = b.installCount ?? 0
      if (aCount !== bCount) return bCount - aCount
      return a.name.localeCompare(b.name)
    }
    return (
      CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] ||
      b.latestVersion.localeCompare(a.latestVersion) ||
      a.name.localeCompare(b.name)
    )
  })
}
