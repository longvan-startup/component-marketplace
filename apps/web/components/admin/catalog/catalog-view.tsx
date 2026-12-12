'use client'

import { useMemo, useRef, useState } from 'react'
import { filterItems, type StatusFilter } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { IconButton } from '../../ui/icon-button'
import { IconChevronLeft, IconChevronRight } from '../../ui/icons'
import { Skeleton } from '../../ui/skeleton'
import { useAdminData } from '../admin-data'
import { CatalogTable } from './catalog-table'
import { CatalogToolbar } from './catalog-toolbar'

const PAGE_SIZE = 10

/* The components page: filter, search, the table and a pager. */
export function CatalogView() {
  const t = useMessages().admin.catalog
  const { status, items, openEditor } = useAdminData()
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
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
      y: 18,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      ease: 'expo.out',
      clearProps: 'transform',
    })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-6">
      <header data-reveal className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="text-muted-foreground">{t.intro}</p>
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
          onCreate={() => openEditor(null)}
        />
      </div>
      <div
        data-reveal
        className="overflow-hidden rounded-[24px] border border-border/60 bg-card/60 p-2 shadow-[0_24px_60px_-40px_var(--color-stage)] backdrop-blur-xl backdrop-saturate-150 md:p-0"
      >
        {status === 'ready' ? (
          <CatalogTable rows={shown} />
        ) : (
          <div aria-busy="true" className="flex flex-col gap-2 p-4">
            {['a', 'b', 'c', 'd', 'e'].map((key) => (
              <Skeleton key={key} className="h-12 w-full rounded-[12px]" />
            ))}
          </div>
        )}
      </div>
      {pages > 1 ? (
        <nav
          data-reveal
          aria-label={t.pageOf(current, pages)}
          className="flex items-center justify-end gap-2"
        >
          <IconButton label={t.prev} disabled={current === 1} onClick={() => setPage(current - 1)}>
            <IconChevronLeft className="size-4" />
          </IconButton>
          <span className="min-w-24 text-center text-sm text-muted-foreground tabular-nums">
            {t.pageOf(current, pages)}
          </span>
          <IconButton
            label={t.next}
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            <IconChevronRight className="size-4" />
          </IconButton>
        </nav>
      ) : null}
    </div>
  )
}
