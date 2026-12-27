'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { IconChevronLeft, IconChevronRight, IconClose } from '@marketplace/web-kit/ui/icons'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { catalogHref, narrowItems, parseCatalogScope } from '../../../features/admin/admin-filters'
import { filterItems, type StatusFilter } from '../../../features/admin/admin-stats'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconPlus } from '../admin-icons'
import { INK_BUTTON, PageHeader, QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'
import { CatalogGrid } from './catalog-grid'
import { CatalogTable } from './catalog-table'
import { CatalogToolbar, type CatalogViewMode } from './catalog-toolbar'

const PAGE_SIZE = 10

/* The components workbench: editorial masthead, status/search/view toolbar,
   toggleable Table Ledger or Visual Studio Grid, and compact pagination. */
export function CatalogView() {
  const m = useMessages()
  const t = m.admin.catalog
  const { status, items, openEditor } = useAdminData()
  const scope = parseCatalogScope(useSearchParams())
  const filter = scope.status
  const narrowed = scope.tier !== null || scope.category !== null
  const [query, setQuery] = useState('')
  const [view, setView] = useState<CatalogViewMode>('table')
  const [page, setPage] = useState(1)
  // A new address (sidebar or dot chart) starts again from the first page.
  const address = catalogHref(scope)
  useEffect(() => setPage(address ? 1 : 0), [address])
  const show = (next: Parameters<typeof catalogHref>[0]) => {
    const prefix = window.location.pathname.split('/admin')[0]
    window.history.replaceState(null, '', `${prefix}${catalogHref(next)}`)
  }
  const scopeRef = useRef<HTMLDivElement>(null)

  const counts = useMemo(() => {
    const published = items.filter((item) => item.isPublished).length
    return { all: items.length, published, draft: items.length - published }
  }, [items])
  const rows = narrowItems(filterItems(items, filter, query), scope)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const shown = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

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
          {[
            scope.category && m.catalog.categories[scope.category],
            scope.tier && TIER_LABEL[scope.tier],
          ]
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
          view={view}
          onView={setView}
        />
      </div>
      {status !== 'ready' ? (
        <StudioSurface>
          <div aria-busy="true" className="flex flex-col gap-2 p-4">
            {['a', 'b', 'c', 'd', 'e'].map((key) => (
              <Skeleton key={key} className="h-14 w-full rounded-md" />
            ))}
          </div>
        </StudioSurface>
      ) : view === 'grid' ? (
        <div data-reveal>
          <CatalogGrid rows={shown} />
        </div>
      ) : (
        <StudioSurface>
          <CatalogTable rows={shown} />
        </StudioSurface>
      )}
      {pages > 1 ? (
        <nav
          data-reveal
          aria-label={t.pageOf(current, pages)}
          className="flex items-center justify-end gap-2"
        >
          <button
            type="button"
            aria-label={t.prev}
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconChevronLeft className="size-4" />
          </button>
          <span className="min-w-24 text-center font-mono text-xs text-muted-foreground tabular-nums">
            {t.pageOf(current, pages)}
          </span>
          <button
            type="button"
            aria-label={t.next}
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconChevronRight className="size-4" />
          </button>
        </nav>
      ) : null}
    </div>
  )
}
