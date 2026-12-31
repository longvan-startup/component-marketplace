'use client'

/**
 * Interactive zero-latency Catalog Explorer for /components. Keeps header
 * count, category tab counts, tier filter, and live search 100% synchronized
 * from a single server fetch while auto-recovering from transient live outages.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { CATEGORIES_IN_ORDER } from '@marketplace/web-kit/catalog/labels'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CollectionId } from '../../../features/catalog/catalog-collections'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import { fullRowLimit, useCatalogBatch } from '../../../features/catalog/use-catalog-batch'
import { useCatalogRecovery } from '../../../features/catalog/use-catalog-recovery'
import { useFavorites } from '../../../features/catalog/use-favorites'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { getDemoManifest } from '../../../features/demo/demo-source'
import { useMessages } from '../../../i18n/client'
import { CardBench, GalleryCard } from './catalog-card'
import {
  deriveCatalogView,
  hiddenOpenItem,
  initialCatalogLimit,
  slideDirection,
  type TierFilter,
  useCatalogCardMotion,
  useCatalogUrlSync,
} from './catalog-filter-state'
import { CatalogFilters } from './catalog-filters'
import { CatalogHeader, CatalogNotice } from './catalog-header'
import { CatalogRevealVeil } from './previews/catalog-reveal-veil'

const CAT_ORDER: readonly (CatalogCategory | undefined)[] = [undefined, ...CATEGORIES_IN_ORDER]
const TIER_ORDER: readonly TierFilter[] = ['all', 'free', 'pro']
const TEASER_COUNT = 4

export function CatalogGrid({
  items,
  demos,
  initialCategory,
  initialCollection,
  initialTag,
  initialQuery,
  initialOpen,
  unavailable,
  sourceMode,
}: {
  items: readonly CatalogItem[]
  demos: Record<string, DemoManifest | null>
  initialCategory?: CatalogCategory
  initialCollection?: CollectionId
  initialTag?: string
  initialQuery?: string
  /** A valid slug from `?open=`: its popup opens on arrival. */
  initialOpen?: string
  unavailable?: boolean
  sourceMode: ApiMode
}) {
  const messages = useMessages()
  const m = messages.catalog
  const recovery = useCatalogRecovery({
    initialItems: items,
    initialUnavailable: unavailable,
    sourceMode,
  })
  const liveItems = recovery.items
  const favorites = useFavorites()
  const resolveDemo = (slug: string) => demos[slug] ?? getDemoManifest(slug)
  const [query, setQuery] = useState(initialQuery ?? '')
  const [category, setCategory] = useState<CatalogCategory | undefined>(initialCategory)
  const [collection, setCollection] = useState<CollectionId | undefined>(initialCollection)
  const [tag, setTag] = useState<string | undefined>(initialTag)
  const [tier, setTier] = useState<TierFilter>('all')
  const [savedOnly, setSavedOnly] = useState(false)
  const [openSlug, setOpenSlug] = useState(initialOpen)
  const [extraShown, setExtraShown] = useState(0)
  const scopeRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const dirRef = useRef<1 | -1>(1)
  const prevCatRef = useRef<CatalogCategory | undefined>(initialCategory)
  const prevTierRef = useRef<TierFilter>('all')

  useEffect(() => {
    setQuery(initialQuery ?? '')
    setCategory(initialCategory)
    setCollection(initialCollection)
    setTag(initialTag)
  }, [initialQuery, initialCategory, initialCollection, initialTag])

  useCatalogUrlSync(query, category, openSlug, tag, collection, (next) => {
    setQuery(next.q)
    setCategory(next.category)
    setCollection(next.collection)
    setTag(next.tag)
    setOpenSlug(next.open)
    setExtraShown(0)
  })

  const { visibleItems, counts, collectionCounts } = useMemo(
    () =>
      deriveCatalogView(liveItems, {
        query,
        category,
        collection,
        tag,
        tier,
        savedOnly,
        savedSlugs: favorites.slugSet,
      }),
    [liveItems, query, category, collection, tag, tier, savedOnly, favorites.slugSet],
  )
  const filterKey = `${category ?? 'all'}|${collection ?? 'all'}|${tag ?? 'all'}|${tier}|${savedOnly ? 'saved' : 'all'}|${query.trim()}`
  useCatalogCardMotion(scopeRef, gridRef, filterKey, dirRef)

  const activeFilterText = [query, tag, collection].filter(Boolean).join(' ')
  const { batch, columns } = useCatalogBatch()
  const firstBatch = initialCatalogLimit(visibleItems, tier, activeFilterText, batch)
  const visibleLimit = fullRowLimit(firstBatch, extraShown, columns)
  const displayedItems = visibleItems.slice(0, visibleLimit)
  const hiddenItems = visibleItems.slice(visibleLimit)
  const remainingCount = hiddenItems.length
  const teaserItems = hiddenItems.slice(0, TEASER_COUNT)
  const proOnlyVeil = remainingCount > 0 && hiddenItems.every((item) => item.accessTier === 'pro')

  const closeBench = () => setOpenSlug(undefined)
  const hiddenOpen = hiddenOpenItem(liveItems, displayedItems, openSlug)

  const selectCategory = (next?: CatalogCategory) => {
    dirRef.current = slideDirection(CAT_ORDER, prevCatRef.current, next)
    prevCatRef.current = next
    setExtraShown(0)
    setCategory(next)
  }

  const selectCollection = (next?: CollectionId) => {
    dirRef.current = next ? 1 : -1
    setExtraShown(0)
    setOpenSlug(undefined)
    setCollection(next)
  }

  const selectTag = (next?: string) => {
    const normalized = next?.trim().toLowerCase() || undefined
    dirRef.current = normalized ? 1 : -1
    setExtraShown(0)
    setOpenSlug(undefined)
    setTag(normalized)
  }

  const selectTier = (next: TierFilter) => {
    dirRef.current = slideDirection(TIER_ORDER, prevTierRef.current, next)
    prevTierRef.current = next
    setExtraShown(0)
    setTier(next)
  }

  const resetAll = () => {
    dirRef.current = -1
    prevCatRef.current = undefined
    prevTierRef.current = 'all'
    setExtraShown(0)
    setQuery('')
    setCategory(undefined)
    setCollection(undefined)
    setTag(undefined)
    setTier('all')
    setSavedOnly(false)
  }

  return (
    <div ref={scopeRef} className="flex flex-col gap-7">
      <CatalogHeader
        total={visibleItems.length}
        page={1}
        query={query}
        savedOnly={savedOnly}
        savedCount={favorites.count}
        onToggleSaved={() => {
          setExtraShown(0)
          setSavedOnly((v) => !v)
        }}
        onClear={() => setQuery('')}
      />

      <CatalogFilters
        activeCategory={category}
        activeCollection={collection}
        activeTag={tag}
        counts={counts}
        collectionCounts={collectionCounts}
        tier={tier}
        onCategoryChange={selectCategory}
        onCollectionChange={selectCollection}
        onClearTag={() => selectTag(undefined)}
        onTierChange={selectTier}
      />

      {recovery.recovering ? (
        <p
          role="status"
          className="rounded-[24px] border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground"
        >
          {messages.common.loading}
        </p>
      ) : recovery.unavailable ? (
        <CatalogNotice
          message={m.unavailable}
          action={messages.common.retry}
          onAction={() => void recovery.retry()}
        />
      ) : visibleItems.length === 0 ? (
        <CatalogNotice
          message={
            savedOnly
              ? m.emptySaved
              : tier !== 'all' || category || collection || tag
                ? m.emptyFiltered
                : m.empty
          }
          action={m.resetFilters}
          onAction={resetAll}
        />
      ) : (
        <>
          <ul
            ref={gridRef}
            className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
          >
            {displayedItems.map((item) => (
              <li key={item.id} className="min-w-0">
                <GalleryCard
                  item={item}
                  demo={resolveDemo(item.slug)}
                  sourceMode={sourceMode}
                  open={openSlug === item.slug}
                  activeTag={tag}
                  onSelectTag={selectTag}
                  onOpen={() => setOpenSlug(item.slug)}
                  onClose={closeBench}
                />
              </li>
            ))}
          </ul>
          {remainingCount > 0 ? (
            <CatalogRevealVeil
              teasers={teaserItems}
              remaining={remainingCount}
              stepSize={batch}
              total={visibleItems.length}
              proOnly={proOnlyVeil}
              onLoadMore={() => setExtraShown((n) => n + batch)}
              onShowAll={() => setExtraShown(visibleItems.length)}
            />
          ) : null}
        </>
      )}
      {hiddenOpen ? (
        <CardBench
          item={hiddenOpen}
          demo={resolveDemo(hiddenOpen.slug)}
          sourceMode={sourceMode}
          onSelectTag={selectTag}
          onClose={closeBench}
        />
      ) : null}
    </div>
  )
}
