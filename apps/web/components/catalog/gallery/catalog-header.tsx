'use client'

/**
 * Clean editorial header for /components. Shows live synchronized result count
 * alongside the heading, plus a removable query chip when filtering from the
 * navbar search popup (avoiding a duplicate search input on the page).
 */
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'
import { IconClose } from '../../ui/icons'

/** The dashed box shown instead of the grid: catalog unavailable or no match. */
export function CatalogNotice({
  message,
  action,
  onAction,
}: {
  message: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onAction}
        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
      >
        {action}
      </button>
    </div>
  )
}

export function CatalogHeader({
  total,
  page,
  query,
  onClear,
}: {
  total: number
  page: number
  query: string
  onClear: () => void
}) {
  const m = useMessages().catalog
  const activeQuery = query.trim() || undefined

  return (
    <header className="flex flex-col gap-2 pt-1">
      <div className="flex flex-wrap items-center gap-3.5">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{m.title}</h1>
        <span aria-hidden="true" className="hidden h-6 w-px bg-border sm:block" />
        <span
          data-catalog-count=""
          className="whitespace-nowrap text-sm font-medium tabular-nums text-foreground/80 sm:text-base"
        >
          {m.summary(total, activeQuery, page)}
        </span>
        {activeQuery ? (
          <button
            type="button"
            data-clear-query=""
            onClick={onClear}
            aria-label={m.clearSearch}
            className="inline-flex h-7 items-center gap-1.5 rounded-badge border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="max-w-[160px] truncate">“{activeQuery}”</span>
            <IconClose />
          </button>
        ) : null}
      </div>
      <p className="text-sm leading-6 text-muted-foreground sm:text-base">{m.metaDescription}</p>
    </header>
  )
}
