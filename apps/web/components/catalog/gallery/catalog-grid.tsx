'use client'

/**
 * Interactive zero-latency Catalog Explorer for /components. Keeps header
 * count, category tab counts, tier filter, and live search 100% synchronized
 * from a single server fetch while maintaining uniform gallery card sizing.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES_IN_ORDER } from '../../../features/catalog/catalog-labels'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { buttonClasses } from '../../ui/button'
import { GalleryCard } from './catalog-card'
import { buildCatalogUrl, deriveCatalogView, type TierFilter } from './catalog-filter-state'
import { CatalogFilters } from './catalog-filters'
import { CatalogHeader } from './catalog-header'

const CAT_ORDER: readonly (CatalogCategory | undefined)[] = [undefined, ...CATEGORIES_IN_ORDER]
const TIER_ORDER: readonly TierFilter[] = ['all', 'free', 'pro']

export function CatalogGrid({
  items,
  demos,
  initialCategory,
  initialQuery,
  unavailable,
  sourceMode,
}: {
  items: readonly CatalogItem[]
  demos: Record<string, DemoManifest | null>
  initialCategory?: CatalogCategory
  initialQuery?: string
  unavailable?: boolean
  sourceMode: ApiMode
}) {
  const messages = useMessages()
  const m = messages.catalog
  const [query, setQuery] = useState(initialQuery ?? '')
  const [category, setCategory] = useState<CatalogCategory | undefined>(initialCategory)
  const [tier, setTier] = useState<TierFilter>('all')
  const scopeRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const mountedRef = useRef(false)
  const dirRef = useRef<1 | -1>(1)
  const prevCatRef = useRef<CatalogCategory | undefined>(initialCategory)
  const prevTierRef = useRef<TierFilter>('all')

  useEffect(() => {
    setQuery(initialQuery ?? '')
    setCategory(initialCategory)
  }, [initialQuery, initialCategory])

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    const nextUrl = buildCatalogUrl(query, category)
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl)
    }
  }, [query, category])

  const { visibleItems, counts } = useMemo(
    () => deriveCatalogView(items, { query, category, tier }),
    [items, query, category, tier],
  )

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

  const filterKey = `${category ?? 'all'}|${tier}|${query.trim()}`
  const lastAnimatedKeyRef = useRef(filterKey)

  useEffect(() => {
    if (lastAnimatedKeyRef.current === filterKey) return
    lastAnimatedKeyRef.current = filterKey
    const gsap = gsapRef.current
    const grid = gridRef.current
    if (!gsap || !grid) return
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-gallery-card]'))
    if (!cards.length) return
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
  }, [filterKey])

  const selectCategory = (next?: CatalogCategory) => {
    const prevIdx = CAT_ORDER.indexOf(prevCatRef.current)
    const nextIdx = CAT_ORDER.indexOf(next)
    dirRef.current = nextIdx >= prevIdx ? 1 : -1
    prevCatRef.current = next
    setCategory(next)
  }

  const selectTier = (next: TierFilter) => {
    const prevIdx = TIER_ORDER.indexOf(prevTierRef.current)
    const nextIdx = TIER_ORDER.indexOf(next)
    dirRef.current = nextIdx >= prevIdx ? 1 : -1
    prevTierRef.current = next
    setTier(next)
  }

  const resetAll = () => {
    dirRef.current = -1
    prevCatRef.current = undefined
    prevTierRef.current = 'all'
    setQuery('')
    setCategory(undefined)
    setTier('all')
  }

  return (
    <div ref={scopeRef} className="flex flex-col gap-7">
      <CatalogHeader
        total={visibleItems.length}
        page={1}
        query={query}
        onClear={() => setQuery('')}
      />

      <CatalogFilters
        activeCategory={category}
        counts={counts}
        tier={tier}
        onCategoryChange={selectCategory}
        onTierChange={selectTier}
      />

      {unavailable ? (
        <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">{m.unavailable}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            {messages.common.retry}
          </button>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {tier !== 'all' || category ? m.emptyFiltered : m.empty}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            {m.resetFilters}
          </button>
        </div>
      ) : (
        <ul
          ref={gridRef}
          className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
        >
          {visibleItems.map((item) => (
            <li key={item.id} className="min-w-0">
              <GalleryCard item={item} demo={demos[item.slug] ?? null} sourceMode={sourceMode} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
