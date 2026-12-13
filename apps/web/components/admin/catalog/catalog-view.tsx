'use client'

import { useMemo, useRef, useState } from 'react'
import { filterItems, type StatusFilter } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { Button } from '../../ui/button'
import { IconChevronLeft, IconChevronRight } from '../../ui/icons'
import { Skeleton } from '../../ui/skeleton'
import { useAdminData } from '../admin-data'
import { IconPlus } from '../admin-icons'
import { StudioSurface } from '../studio-surface'
import { CatalogGrid } from './catalog-grid'
import { CatalogTable } from './catalog-table'
import { CatalogToolbar, type CatalogViewMode } from './catalog-toolbar'

const PAGE_SIZE = 10

/* The components workbench: editorial masthead, status/search/view toolbar,
   toggleable Table Ledger or Visual Studio Grid, and compact pagination. */
export function CatalogView() {
  const t = useMessages().admin.catalog
  const { status, items, openEditor } = useAdminData()
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<CatalogViewMode>('table')
  const [page, setPage] = useState(1)
  const scopeRef = useRef<HTMLDivElement>(null)

  const counts = useMemo(() => {
    const published = items.filter((item) => item.isPublished).length
    return { all: items.length, published, draft: items.length - published }
  }, [items])
  const rows = useMemo(() => filterItems(items, filter, query), [items, filter, query])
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
    <div ref={scopeRef} className="flex flex-col gap-6">
      <header
        data-reveal
        className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.intro}</p>
        </div>
        <Button onClick={() => openEditor(null)} className="h-10 w-fit gap-2 rounded-md! px-4">
          <IconPlus className="size-4" />
          <span>{t.create}</span>
        </Button>
      </header>
      <div data-reveal>
        <CatalogToolbar
          status={filter}
          onStatus={(next) => {
            setFilter(next)
            setPage(1)
          }}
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
