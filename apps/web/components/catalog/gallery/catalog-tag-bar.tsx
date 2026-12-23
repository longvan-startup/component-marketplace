'use client'

/**
 * Compact horizontal/wrapping tag filter chips for /components. Surfaces top
 * tags by usage and pins any active tag chosen from a card or URL so users can
 * filter and clear tags in one tap across phone and desktop viewports.
 */
import { useMessages } from '../../../i18n/client'
import type { CatalogTagEntry } from './catalog-filter-state'

export function CatalogTagBar({
  tags,
  activeTag,
  onSelectTag,
}: {
  tags: readonly CatalogTagEntry[]
  activeTag?: string
  onSelectTag: (tag?: string) => void
}) {
  const m = useMessages().catalog
  if (tags.length === 0 && !activeTag) return null

  const normalizedActive = activeTag?.trim().toLowerCase()
  const hasActiveInList = !normalizedActive || tags.some((entry) => entry.tag === normalizedActive)
  const displayTags: CatalogTagEntry[] =
    normalizedActive && !hasActiveInList
      ? [{ tag: normalizedActive, count: 0 }, ...tags]
      : [...tags]

  return (
    <nav
      aria-label={m.tagFilterLabel}
      className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0"
    >
      <button
        type="button"
        data-tag-chip="all"
        aria-pressed={!normalizedActive}
        onClick={() => onSelectTag(undefined)}
        className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-badge border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] ${
          !normalizedActive
            ? 'border-foreground bg-foreground text-background'
            : 'border-border/80 bg-card text-muted-foreground hover:border-border hover:text-foreground'
        }`}
      >
        {m.allTags}
      </button>

      {displayTags.map(({ tag, count }) => {
        const active = normalizedActive === tag
        return (
          <button
            key={tag}
            type="button"
            data-tag-chip={tag}
            aria-pressed={active}
            aria-label={active ? m.clearTag : m.filterByTag(tag)}
            onClick={() => onSelectTag(active ? undefined : tag)}
            className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-badge border px-3 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] ${
              active
                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                : 'border-border/80 bg-card text-muted-foreground hover:border-primary/45 hover:text-foreground'
            }`}
          >
            <span>#{tag}</span>
            {count > 0 ? (
              <span
                className={`text-[10.5px] tabular-nums ${
                  active ? 'text-primary-foreground/80' : 'text-muted-foreground/70'
                }`}
              >
                {count}
              </span>
            ) : null}
          </button>
        )
      })}
    </nav>
  )
}
