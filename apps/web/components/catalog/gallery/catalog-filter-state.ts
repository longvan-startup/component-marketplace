/**
 * Pure client-side catalog filter + synchronized count derivation. Computes
 * matching items and per-category counts from a single catalog fetch so header
 * totals, category tabs, tier pills, and search stay 100% consistent in <1ms.
 * Also mirrors the filters and the open popup in the URL.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { type RefObject, useEffect, useRef } from 'react'
import { searchCatalogItems } from '../../../features/catalog/catalog-search'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'

export type TierFilter = 'all' | 'free' | 'pro'
export type CategoryCounts = { all: number } & Record<CatalogCategory, number>

/** Places Free items before Pro items while preserving relative order inside each tier. */
export function orderFreeBeforePro(items: readonly CatalogItem[]): CatalogItem[] {
  const free: CatalogItem[] = []
  const pro: CatalogItem[] = []
  for (const item of items) {
    if (item.accessTier === 'pro') pro.push(item)
    else free.push(item)
  }
  return [...free, ...pro]
}

/** Caps the initial batch (default 6) and never crosses from Free into Pro on first paint. */
export function initialCatalogLimit(
  visibleItems: readonly CatalogItem[],
  tier: TierFilter,
  query: string,
  fallback = 6,
): number {
  if (tier === 'all' && !query.trim()) {
    const freeCount = visibleItems.filter((item) => item.accessTier !== 'pro').length
    const proCount = visibleItems.length - freeCount
    if (freeCount > 0 && proCount > 0) return Math.min(freeCount, fallback)
  }
  return fallback
}

export function deriveCatalogView(
  items: readonly CatalogItem[],
  filters: {
    query: string
    category?: CatalogCategory
    tier: TierFilter
    savedOnly?: boolean
    savedSlugs?: ReadonlySet<string>
  },
): {
  visibleItems: CatalogItem[]
  counts: CategoryCounts
} {
  const needle = filters.query.trim()
  const byQuery = needle ? searchCatalogItems(items, needle) : orderFreeBeforePro(items)
  const bySaved = filters.savedOnly
    ? byQuery.filter((item) => filters.savedSlugs?.has(item.slug) ?? false)
    : byQuery
  const byTier =
    filters.tier === 'all' ? bySaved : bySaved.filter((item) => item.accessTier === filters.tier)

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

/** The /components URL for a search, a category and the component whose popup
 * is open. Empty values are left out, so closing the popup gives a clean URL. */
export function buildCatalogUrl(query: string, category?: CatalogCategory, open?: string): string {
  const params = new URLSearchParams()
  const trimmed = query.trim()
  if (trimmed) params.set('q', trimmed)
  if (category) params.set('category', category)
  if (open) params.set('open', open)
  const qs = params.toString()
  return qs ? `/components?${qs}` : '/components'
}

/** The link to share one component: the catalog with its popup open. No
 * language prefix, so the reader gets the page in their own language. */
export function componentShareUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, '')}${buildCatalogUrl('', undefined, slug)}`
}

/** The open component when the filters hide its card, so the grid shows its
 * popup on its own; undefined when its card is visible or nothing is open. */
export function hiddenOpenItem(
  items: readonly CatalogItem[],
  visible: readonly CatalogItem[],
  open?: string,
): CatalogItem | undefined {
  if (!open || visible.some((item) => item.slug === open)) return undefined
  return items.find((item) => item.slug === open)
}

/** 1 when `next` sits after `prev` in `order`, so cards slide in from the right. */
export function slideDirection<T>(order: readonly T[], prev: T, next: T): 1 | -1 {
  return order.indexOf(next) >= order.indexOf(prev) ? 1 : -1
}

/** Mirrors the search, category and open popup in the URL without a reload.
 * Skips the first render: the server already rendered that URL. */
export function useCatalogUrlSync(query: string, category?: CatalogCategory, open?: string) {
  const mountedRef = useRef(false)
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    const nextUrl = buildCatalogUrl(query, category, open)
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl)
    }
  }, [query, category, open])
}

/** Handles initial GSAP card entrance and directional filter transition stagger. */
export function useCatalogCardMotion(
  scopeRef: RefObject<HTMLDivElement | null>,
  gridRef: RefObject<HTMLUListElement | null>,
  filterKey: string,
  dirRef: RefObject<1 | -1>,
) {
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const lastKeyRef = useRef(filterKey)

  useGsapScope(scopeRef, ({ gsap }) => {
    gsapRef.current = gsap
    const cards = gridRef.current?.querySelectorAll('[data-gallery-card]')
    if (!cards?.length) return
    gsap.fromTo(
      cards,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.032,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
    )
  })

  useEffect(() => {
    if (lastKeyRef.current === filterKey) return
    lastKeyRef.current = filterKey
    const gsap = gsapRef.current
    const cards = Array.from(
      gridRef.current?.querySelectorAll<HTMLElement>('[data-gallery-card]') ?? [],
    )
    if (!gsap || !cards.length) return
    gsap.killTweensOf(cards)
    gsap.fromTo(
      cards,
      { x: dirRef.current * 14, y: 8, scale: 0.97, opacity: 0 },
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.28,
        stagger: 0.03,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      },
    )
  }, [filterKey, gridRef, dirRef])
}
