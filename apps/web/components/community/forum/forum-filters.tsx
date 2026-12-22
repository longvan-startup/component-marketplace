'use client'

/**
 * Filter bar for the Community Forum feed: category pills, search input, sort
 * dropdown, and removable component-slug filter chip (for DemoBench deep links).
 */
import {
  FORUM_CATEGORIES,
  type ForumCategorySlug,
  type ForumSort,
} from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

const SORTS: readonly ForumSort[] = ['active', 'newest', 'top']

export function ForumFilters({
  category,
  sort,
  query,
  componentSlug,
  onCategory,
  onSort,
  onQuery,
  onClearComponent,
}: {
  category: ForumCategorySlug | 'all'
  sort: ForumSort
  query: string
  componentSlug: string
  onCategory: (next: ForumCategorySlug | 'all') => void
  onSort: (next: ForumSort) => void
  onQuery: (next: string) => void
  onClearComponent: () => void
}) {
  const m = useMessages().community

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-forum-category="all"
          aria-pressed={category === 'all'}
          onClick={() => onCategory('all')}
          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
            category === 'all'
              ? 'border-primary/40 bg-primary/12 text-primary'
              : 'border-border/80 bg-card text-muted-foreground hover:border-border hover:text-foreground'
          }`}
        >
          {m.allCategories}
        </button>
        {FORUM_CATEGORIES.map((cat) => {
          const active = category === cat.slug
          return (
            <button
              key={cat.slug}
              type="button"
              data-forum-category={cat.slug}
              aria-pressed={active}
              onClick={() => onCategory(cat.slug)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                active
                  ? 'border-primary/40 bg-primary/12 text-primary'
                  : 'border-border/80 bg-card text-muted-foreground hover:border-border hover:text-foreground'
              }`}
            >
              {m.categories[cat.slug]}
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={m.searchPlaceholder}
            aria-label={m.searchPlaceholder}
            className="h-10 w-full rounded-full border border-border/80 bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
            {m.sortLabel}
          </span>
          <div className="inline-flex shrink-0 rounded-full border border-border/80 bg-muted/50 p-0.5">
            {SORTS.map((item) => (
              <button
                key={item}
                type="button"
                data-forum-sort={item}
                aria-pressed={sort === item}
                onClick={() => onSort(item)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                  sort === item
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m.sorts[item]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {componentSlug ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/8 px-3.5 py-2 text-xs text-foreground">
          <span className="font-mono">{m.filteringComponent(componentSlug)}</span>
          <button
            type="button"
            onClick={onClearComponent}
            className="cursor-pointer rounded-full border border-primary/35 bg-card px-2.5 py-0.5 font-medium text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {m.clearFilter}
          </button>
        </div>
      ) : null}
    </div>
  )
}
