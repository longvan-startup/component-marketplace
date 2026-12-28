import { IconChevronLeft, IconChevronRight } from '@marketplace/web-kit/ui/icons'
import { useMessages } from '../../i18n/client'

const PAGE_BUTTON =
  'inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45'

export function CatalogPagination({
  page,
  pages,
  onPage,
}: {
  page: number
  pages: number
  onPage: (page: number) => void
}) {
  const t = useMessages().catalog
  if (pages <= 1) return null
  return (
    <nav
      data-reveal
      aria-label={t.pageOf(page, pages)}
      className="flex items-center justify-end gap-2"
    >
      <button
        type="button"
        aria-label={t.prev}
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
        className={PAGE_BUTTON}
      >
        <IconChevronLeft className="size-4" />
      </button>
      <span className="min-w-24 text-center font-mono text-xs text-muted-foreground tabular-nums">
        {t.pageOf(page, pages)}
      </span>
      <button
        type="button"
        aria-label={t.next}
        disabled={page === pages}
        onClick={() => onPage(page + 1)}
        className={PAGE_BUTTON}
      >
        <IconChevronRight className="size-4" />
      </button>
    </nav>
  )
}
