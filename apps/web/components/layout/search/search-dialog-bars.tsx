'use client'

/**
 * Category filter tabs and keyboard legend footer bar for SearchDialog.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { CATEGORIES_IN_ORDER } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'

export function SearchCategoryBar({
  category,
  resultCount,
  onSelectCategory,
}: {
  category: CatalogCategory | undefined
  resultCount: number
  onSelectCategory: (category: CatalogCategory | undefined) => void
}) {
  const m = useMessages()
  const s = m.layout.search

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {([undefined, ...CATEGORIES_IN_ORDER] as const).map((cat) => {
          const active = cat === category
          return (
            <button
              key={cat ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectCategory(cat)}
              className={`inline-flex min-h-11 items-center rounded-badge px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {cat ? m.catalog.categories[cat] : s.allCategories}
            </button>
          )
        })}
      </div>
      <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
        {s.resultsCount(resultCount)}
      </span>
    </div>
  )
}

export function SearchFooterBar({ query, onViewAll }: { query: string; onViewAll: () => void }) {
  const s = useMessages().layout.search

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/35 px-4 py-2 text-xs text-muted-foreground">
      <div className="hidden items-center gap-3 sm:flex">
        <span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            ↑↓
          </kbd>{' '}
          {s.navHint}
        </span>
        <span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            Enter
          </kbd>{' '}
          {s.selectHint}
        </span>
        <span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            Esc
          </kbd>{' '}
          {s.closeHint}
        </span>
      </div>
      <button
        type="button"
        onClick={onViewAll}
        className="inline-flex min-h-11 items-center font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {query.trim() ? s.viewAllFor(query.trim()) : s.viewAll}
      </button>
    </div>
  )
}
