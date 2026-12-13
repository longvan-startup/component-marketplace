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
import { CardBench, GalleryCard } from './catalog-card'
import {
  deriveCatalogView,
  hiddenOpenItem,
  slideDirection,
  type TierFilter,
  useCatalogUrlSync,
} from './catalog-filter-state'
import { CatalogFilters } from './catalog-filters'
import { CatalogHeader, CatalogNotice } from './catalog-header'

const CAT_ORDER: readonly (CatalogCategory | undefined)[] = [undefined, ...CATEGORIES_IN_ORDER]
const TIER_ORDER: readonly TierFilter[] = ['all', 'free', 'pro']

export function CatalogGrid({
  items,
  demos,
  initialCategory,
  initialQuery,
  initialOpen,
  unavailable,
  sourceMode,
}: {
  items: readonly CatalogItem[]
  demos: Record<string, DemoManifest | null>
  initialCategory?: CatalogCategory
  initialQuery?: string
  /** A valid slug from `?open=`: its popup opens on arrival. */
  initialOpen?: string
  unavailable?: boolean
  sourceMode: ApiMode
}) {
  const messages = useMessages()
  const m = messages.catalog
  const [query, setQuery] = useState(initialQuery ?? '')
  const [category, setCategory] = useState<CatalogCategory | undefined>(initialCategory)
  const [tier, setTier] = useState<TierFilter>('all')
  const [openSlug, setOpenSlug] = useState(initialOpen)
  const scopeRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const dirRef = useRef<1 | -1>(1)
  const prevCatRef = useRef<CatalogCategory | undefined>(initialCategory)
  const prevTierRef = useRef<TierFilter>('all')

  useEffect(() => {
    setQuery(initialQuery ?? '')
    setCategory(initialCategory)
  }, [initialQuery, initialCategory])

  useCatalogUrlSync(query, category, openSlug)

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

  const closeBench = () => setOpenSlug(undefined)
  const hiddenOpen = hiddenOpenItem(items, visibleItems, openSlug)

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
    dirRef.current = slideDirection(CAT_ORDER, prevCatRef.current, next)
    prevCatRef.current = next
    setCategory(next)
  }

  const selectTier = (next: TierFilter) => {
    dirRef.current = slideDirection(TIER_ORDER, prevTierRef.current, next)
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
        <CatalogNotice
          message={m.unavailable}
          action={messages.common.retry}
          onAction={() => window.location.reload()}
        />
      ) : visibleItems.length === 0 ? (
        <CatalogNotice
          message={tier !== 'all' || category ? m.emptyFiltered : m.empty}
          action={m.resetFilters}
          onAction={resetAll}
        />
      ) : (
        <ul
          ref={gridRef}
          className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
        >
          {visibleItems.map((item) => (
            <li key={item.id} className="min-w-0">
              <GalleryCard
                item={item}
                demo={demos[item.slug] ?? null}
                sourceMode={sourceMode}
                open={openSlug === item.slug}
                onOpen={() => setOpenSlug(item.slug)}
                onClose={closeBench}
              />
            </li>
          ))}
        </ul>
      )}
      {hiddenOpen ? (
        <CardBench
          item={hiddenOpen}
          demo={demos[hiddenOpen.slug] ?? null}
          sourceMode={sourceMode}
          onClose={closeBench}
        />
      ) : null}
    </div>
  )
}
