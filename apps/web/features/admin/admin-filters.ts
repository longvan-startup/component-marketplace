import type { CatalogCategory } from '@marketplace/shared'
import type { AdminItem } from './admin-source'
import { CATEGORY_ORDER, type StatusFilter } from './admin-stats'

/** What the components page is narrowed to, as carried by its address. */
export type CatalogScope = {
  status: StatusFilter
  tier: ComponentAccessTier | null
  category: CatalogCategory | null
}

type ComponentAccessTier = AdminItem['accessTier']

type ParamReader = { get(name: string): string | null }

/** Reads the filters from a query string; unknown values are ignored. */
export function parseCatalogScope(params: ParamReader): CatalogScope {
  const status = params.get('status')
  const tier = params.get('tier')
  const category = params.get('category')
  return {
    status: status === 'published' || status === 'draft' ? status : 'all',
    tier: tier === 'free' || tier === 'pro' ? tier : null,
    category: CATEGORY_ORDER.find((known) => known === category) ?? null,
  }
}

/** The components page address for a set of filters. */
export function catalogHref(scope: Partial<CatalogScope>): string {
  const params = new URLSearchParams()
  if (scope.status && scope.status !== 'all') params.set('status', scope.status)
  if (scope.category) params.set('category', scope.category)
  if (scope.tier) params.set('tier', scope.tier)
  const query = params.toString()
  return query ? `/admin/components?${query}` : '/admin/components'
}

/** Rows matching the tier and category narrowing. */
export function narrowItems(items: readonly AdminItem[], scope: CatalogScope): AdminItem[] {
  return items.filter(
    (item) =>
      (!scope.tier || item.accessTier === scope.tier) &&
      (!scope.category || item.category === scope.category),
  )
}
