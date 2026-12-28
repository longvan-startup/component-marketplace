import type { AdminStatsResponse, CatalogCategory } from '@marketplace/shared'
import type { AdminItem } from './admin-source'

export const CATEGORY_ORDER: CatalogCategory[] = ['animation', 'react-component', 'tool']

export type AdminStats = {
  total: number
  published: number
  drafts: number
  pro: number
  free: number
  /** 0 to 1; 0 when there are no components. */
  publishedShare: number
  byCategory: { category: CatalogCategory; count: number; published: number }[]
  users: { total: number; proMembers: number }
}

/** The overview numbers, worked out from the admin list when stats haven't loaded. */
export function adminStats(items: readonly AdminItem[]): AdminStats {
  const published = items.filter((item) => item.isPublished).length
  const pro = items.filter((item) => item.accessTier === 'pro').length
  return {
    total: items.length,
    published,
    drafts: items.length - published,
    pro,
    free: items.length - pro,
    publishedShare: items.length ? published / items.length : 0,
    byCategory: CATEGORY_ORDER.map((category) => {
      const inCategory = items.filter((item) => item.category === category)
      return {
        category,
        count: inCategory.length,
        published: inCategory.filter((item) => item.isPublished).length,
      }
    }),
    users: { total: 0, proMembers: 0 },
  }
}

/** Builds overview metrics from `/admin/stats`, supplementing per-category published counts from items. */
export function adminStatsFromApi(
  api: AdminStatsResponse,
  items: readonly AdminItem[],
): AdminStats {
  const { total, published, draft, byCategory, byTier } = api.components
  return {
    total,
    published,
    drafts: draft,
    pro: byTier.pro,
    free: byTier.free,
    publishedShare: total ? published / total : 0,
    byCategory: CATEGORY_ORDER.map((category) => {
      const count = byCategory[category]
      const liveInCategory = items.filter(
        (item) => item.category === category && item.isPublished,
      ).length
      return {
        category,
        count,
        published: Math.min(count, liveInCategory),
      }
    }),
    users: api.users,
  }
}

export type StatusFilter = 'all' | 'published' | 'draft'
