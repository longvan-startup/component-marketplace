/**
 * Pure client-side catalog filter + synchronized count derivation. Computes
 * matching items and per-category counts from a single catalog fetch so header
 * totals, category tabs, tier pills, and search stay 100% consistent in <1ms.
 * Also mirrors the filters and the open popup in the URL.
 */
import { type CatalogCategory, catalogCategorySchema } from '@marketplace/shared'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type RefObject, useEffect, useRef } from 'react'
import {
  type CollectionCounts,
  type CollectionId,
  deriveCollectionCounts,
  itemMatchesCollection,
  parseCollectionId,
} from '../../../features/catalog/catalog-collections'
import { searchCatalogItems } from '../../../features/catalog/catalog-search'
import type { CatalogItem } from '../../../features/catalog/catalog-source'

export type TierFilter = 'all' | 'free' | 'pro'
export type CategoryCounts = { all: number } & Record<CatalogCategory, number>
export type CatalogTagEntry = { tag: string; count: number }

/** Collects normalized lowercase tags sorted by usage desc, then alphabetically. */
export function collectCatalogTags(items: readonly CatalogItem[], limit = 14): CatalogTagEntry[] {
  const tally = new Map<string, number>()
  for (const item of items) {
    const seen = new Set<string>()
    for (const raw of item.tags) {
      const normalized = raw.trim().toLowerCase()
      if (!normalized || seen.has(normalized)) continue
      seen.add(normalized)
      tally.set(normalized, (tally.get(normalized) ?? 0) + 1)
    }
  }
  return Array.from(tally.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit)
}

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
    collection?: CollectionId
    tag?: string
    tier: TierFilter
    savedOnly?: boolean
    savedSlugs?: ReadonlySet<string>
  },
): {
  visibleItems: CatalogItem[]
  counts: CategoryCounts
  collectionCounts: CollectionCounts
} {
  const needle = filters.query.trim()
  const tagNeedle = filters.tag?.trim().toLowerCase() ?? ''
  const byQuery = needle ? searchCatalogItems(items, needle) : orderFreeBeforePro(items)
  const byTag = tagNeedle
    ? byQuery.filter((item) => item.tags.some((t) => t.toLowerCase() === tagNeedle))
    : byQuery
  const bySaved = filters.savedOnly
    ? byTag.filter((item) => filters.savedSlugs?.has(item.slug) ?? false)
    : byTag
  const byTier =
    filters.tier === 'all' ? bySaved : bySaved.filter((item) => item.accessTier === filters.tier)

  const collectionCounts = deriveCollectionCounts(byTier)
  const byCollection = filters.collection
    ? byTier.filter((item) => itemMatchesCollection(item, filters.collection as CollectionId))
    : byTier

  const counts: CategoryCounts = {
    all: byCollection.length,
    animation: 0,
    'react-component': 0,
    tool: 0,
  }
  for (const item of byCollection) counts[item.category] += 1

  const visibleItems = filters.category
    ? byCollection.filter((item) => item.category === filters.category)
    : byCollection

  return { visibleItems, counts, collectionCounts }
}

/** The /components URL for search, category, tag, collection and open popup. */
export function buildCatalogUrl(
  query: string,
  category?: CatalogCategory,
  open?: string,
  tag?: string,
  collection?: CollectionId,
): string {
  const params = new URLSearchParams()
  const trimmed = query.trim()
  const trimmedTag = tag?.trim().toLowerCase()
  if (trimmed) params.set('q', trimmed)
  if (category) params.set('category', category)
  if (collection) params.set('collection', collection)
  if (trimmedTag) params.set('tag', trimmedTag)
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

/** Mirrors search, category, tag, collection and open popup in the URL, and restores state on Back/Forward. */
export function useCatalogUrlSync(
  query: string,
  category?: CatalogCategory,
  open?: string,
  tag?: string,
  collection?: CollectionId,
  onHistoryPop?: (next: {
    q: string
    category?: CatalogCategory
    tag?: string
    collection?: CollectionId
    open?: string
  }) => void,
) {
  const mountedRef = useRef(false)
  const prevNavRef = useRef(`${category ?? ''}|${tag ?? ''}|${collection ?? ''}`)
  const popRef = useRef(onHistoryPop)
  popRef.current = onHistoryPop

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    const nextUrl = buildCatalogUrl(query, category, open, tag, collection)
    const navKey = `${category ?? ''}|${tag ?? ''}|${collection ?? ''}`
    const shouldPush = navKey !== prevNavRef.current
    prevNavRef.current = navKey
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      if (shouldPush) window.history.pushState(window.history.state, '', nextUrl)
      else window.history.replaceState(window.history.state, '', nextUrl)
    }
  }, [query, category, open, tag, collection])

  useEffect(() => {
    const onPop = () => {
      const sp = new URLSearchParams(window.location.search)
      const catParsed = catalogCategorySchema.safeParse(sp.get('category') ?? '')
      const nextCat = catParsed.success ? catParsed.data : undefined
      const nextTag = sp.get('tag')?.trim().toLowerCase() || undefined
      const nextCol = parseCollectionId(sp.get('collection') ?? undefined)
      prevNavRef.current = `${nextCat ?? ''}|${nextTag ?? ''}|${nextCol ?? ''}`
      popRef.current?.({
        q: sp.get('q') ?? '',
        category: nextCat,
        tag: nextTag,
        collection: nextCol,
        open: sp.get('open') ?? undefined,
      })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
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
