'use client'

import { Badge } from '@marketplace/web-kit/ui/badge'
import { Button } from '@marketplace/web-kit/ui/button'
import { TIER_LABEL, tierVariant } from '../../../features/catalog/catalog-labels'
import { extractInitials } from '../../../features/catalog/catalog-search'
/**
 * Interactive Search result list inside the Search modal popup. Handles empty,
 * loading, unavailable, and ranked results with highlighted matches.
 */
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const rawNeedle = query.trim().toLowerCase()
  if (!rawNeedle) return <>{text}</>
  const lower = text.toLowerCase()
  // Prefer highlighting a word-start match (e.g. "Hold-to-Confirm [D]etent" for "d")
  let idx = -1
  for (let i = 0; i <= lower.length - rawNeedle.length; i += 1) {
    const atBoundary = i === 0 || !/[a-z0-9]/.test(lower[i - 1] ?? '')
    if (atBoundary && lower.startsWith(rawNeedle, i)) {
      idx = i
      break
    }
  }
  if (idx === -1) idx = lower.indexOf(rawNeedle)
  if (idx === -1) return <>{text}</>
  const end = idx + rawNeedle.length
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-xs bg-primary/20 px-0.5 text-foreground">
        {text.slice(idx, end)}
      </mark>
      {text.slice(end)}
    </>
  )
}

export function SearchResults({
  items,
  query,
  activeIndex,
  loading,
  unavailable,
  onRetry,
  onHoverIndex,
  onSelect,
  onViewAll,
}: {
  items: CatalogItem[]
  query: string
  activeIndex: number
  loading: boolean
  unavailable: boolean
  onRetry: () => void
  onHoverIndex: (index: number) => void
  onSelect: (item: CatalogItem) => void
  onViewAll: () => void
}) {
  const m = useMessages()
  const s = m.layout.search

  if (loading && items.length === 0) {
    return (
      <p role="status" className="px-4 py-10 text-center text-sm text-muted-foreground">
        {s.loading}
      </p>
    )
  }

  if (unavailable && items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
        <p className="text-sm text-muted-foreground">{s.unavailable}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {m.common.retry}
          </Button>
          <Button size="sm" onClick={onViewAll}>
            {s.viewAll}
          </Button>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
        <p className="text-sm font-medium text-foreground">{s.emptyTitle}</p>
        <p className="text-xs text-muted-foreground">{s.emptyHint}</p>
        <Button variant="secondary" size="sm" onClick={onViewAll} className="mt-2">
          {s.viewAll}
        </Button>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-1 p-2">
      {items.map((item, index) => {
        const active = index === activeIndex
        const initials = extractInitials(item.name).slice(0, 3).toUpperCase() || 'UI'
        return (
          <li key={item.id}>
            <button
              type="button"
              data-search-index={index}
              aria-current={active ? 'true' : undefined}
              onPointerEnter={() => onHoverIndex(index)}
              onClick={() => onSelect(item)}
              className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? 'bg-primary/10 text-foreground' : 'hover:bg-muted/70'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold ${
                  active
                    ? 'border-primary/40 bg-primary text-primary-foreground'
                    : 'border-border bg-muted text-foreground'
                }`}
              >
                {initials}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    <HighlightMatch text={item.name} query={query} />
                  </span>
                  {item.accessTier ? (
                    <Badge variant={tierVariant(item.accessTier)}>
                      {TIER_LABEL[item.accessTier]}
                    </Badge>
                  ) : null}
                  {item.isPublished ? null : (
                    <Badge variant="neutral">{m.catalog.status.draft}</Badge>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {m.catalog.categories[item.category]} ·{' '}
                  {m.catalog.componentCopy[item.slug]?.summary ?? item.summary}
                </span>
              </span>

              <span
                className={`hidden shrink-0 rounded-badge px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground'
                }`}
              >
                {s.openDemo}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
