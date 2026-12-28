'use client'

import type { AdminComponentsListRequest } from '@marketplace/shared'
import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { IconClose } from '@marketplace/web-kit/ui/icons'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { catalogHref, parseCatalogScope } from '../../features/admin/admin-filters'
import type { StatusFilter } from '../../features/admin/admin-stats'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconPlus } from '../admin-icons'
import { INK_BUTTON, PageHeader, QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'
import { CatalogGrid } from './catalog-grid'
import { CatalogPagination } from './catalog-pagination'
import { CatalogTable } from './catalog-table'
import { CatalogToolbar, type CatalogViewMode } from './catalog-toolbar'
import { type AdminSort, useCatalogPage } from './use-catalog-page'

const PAGE_SIZE = 10
const SEARCH_DELAY_MS = 300

/* The components workbench: editorial masthead, status/search/view toolbar,
   toggleable Table Ledger or Visual Studio Grid, and compact pagination. */
export function CatalogView() {
  const m = useMessages()
  const t = m.catalog
  const { status, items, source, openEditor } = useAdminData()
  const scope = parseCatalogScope(useSearchParams())
  const filter = scope.status
  const narrowed = scope.tier !== null || scope.category !== null
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<AdminSort>('newest')
  const [view, setView] = useState<CatalogViewMode>('table')
  const [page, setPage] = useState(1)
  // A new address (sidebar or dot chart) starts again from the first page.
  const address = catalogHref(scope)
  useEffect(() => setPage(address ? 1 : 0), [address])
  const show = (next: Parameters<typeof catalogHref>[0]) => {
    window.history.replaceState(null, '', catalogHref(next))
  }
  const scopeRef = useRef<HTMLDivElement>(null)

  const counts = useMemo(() => {
    const published = items.filter((item) => item.isPublished).length
    return { all: items.length, published, draft: items.length - published }
  }, [items])
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const { tier, category } = scope
  const request = useMemo<AdminComponentsListRequest>(
    () => ({
      q: search || undefined,
      published: filter === 'all' ? undefined : filter === 'published' ? 'true' : 'false',
      accessTier: tier ?? undefined,
      category: category ?? undefined,
      sort,
      page,
      pageSize: PAGE_SIZE,
    }),
    [search, filter, tier, category, sort, page],
  )
  const list = useCatalogPage(source, request, items, status === 'ready')
  const pages = Math.max(1, Math.ceil((list.total ?? 0) / PAGE_SIZE))
  // The last row of the last page can leave the filter.
  useEffect(() => {
    if (!list.pending && list.total !== null && page > pages) setPage(pages)
  }, [list.pending, list.total, page, pages])

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 10,
      opacity: 0,
      duration: 0.34,
      stagger: 0.04,
      ease: 'power3.out',
      clearProps: 'transform',
    })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-3">
      <PageHeader title={t.title} intro={t.intro}>
        <button type="button" onClick={() => openEditor(null)} className={INK_BUTTON}>
          <IconPlus className="size-4" />
          {t.create}
        </button>
      </PageHeader>
      {narrowed ? (
        <button type="button" onClick={() => show({ status: filter })} className={QUIET_BUTTON}>
          {[scope.category && m.categories[scope.category], scope.tier && TIER_LABEL[scope.tier]]
            .filter(Boolean)
            .join(' · ')}
          <IconClose className="size-3" />
          <span className="sr-only">{t.clearScope}</span>
        </button>
      ) : null}
      <div data-reveal>
        <CatalogToolbar
          status={filter}
          onStatus={(next: StatusFilter) => show({ ...scope, status: next })}
          query={query}
          onQuery={(next) => {
            setQuery(next)
            setPage(1)
          }}
          counts={counts}
          sort={sort}
          onSort={(next) => {
            setSort(next)
            setPage(1)
          }}
          view={view}
          onView={setView}
        />
      </div>
      {list.failed ? (
        <StudioSurface className="flex flex-col items-center gap-3 px-4 py-12">
          <p role="alert" className="text-sm text-muted-foreground">
            {t.loadFailed}
          </p>
          <button type="button" onClick={list.retry} className={QUIET_BUTTON}>
            {t.retry}
          </button>
        </StudioSurface>
      ) : status !== 'ready' || list.total === null ? (
        <StudioSurface>
          <div aria-busy="true" className="flex flex-col gap-2 p-4">
            {['a', 'b', 'c', 'd', 'e'].map((key) => (
              <Skeleton key={key} className="h-14 w-full rounded-md" />
            ))}
          </div>
        </StudioSurface>
      ) : (
        <div
          data-reveal
          aria-busy={list.pending}
          className={list.pending ? 'opacity-60 transition-opacity' : 'transition-opacity'}
        >
          {view === 'grid' ? (
            <CatalogGrid rows={list.rows} />
          ) : (
            <StudioSurface>
              <CatalogTable rows={list.rows} />
            </StudioSurface>
          )}
        </div>
      )}
      <CatalogPagination page={page} pages={pages} onPage={setPage} />
    </div>
  )
}
