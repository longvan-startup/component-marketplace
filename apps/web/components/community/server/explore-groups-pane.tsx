'use client'

/**
 * Compact Discover & Join Component Groups pane: category tabs, instant search,
 * dense scannable rows, and progressive reveal (6 items at a time) so the list
 * never turns into a tall card wall.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { useState } from 'react'
import { CATEGORIES_IN_ORDER, TIER_LABEL } from '../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { SearchIcon } from '../hub/community-icons'

const INITIAL_LIMIT = 6

function monogramOf(name: string): string {
  const words = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function ExploreGroupsPane({
  items,
  isJoined,
  onToggleJoin,
  onOpenComponent,
}: {
  items: readonly CatalogItem[]
  isJoined: (slug: string) => boolean
  onToggleJoin: (slug: string) => void
  onOpenComponent: (slug: string) => void
}) {
  const m = useMessages()
  const hub = m.community.hub
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState<CatalogCategory | 'all'>('all')
  const [limit, setLimit] = useState(INITIAL_LIMIT)
  const needle = query.trim().toLowerCase()

  const byCat = activeCat === 'all' ? items : items.filter((item) => item.category === activeCat)
  const filtered = needle
    ? byCat.filter(
        (item) =>
          item.name.toLowerCase().includes(needle) ||
          item.slug.toLowerCase().includes(needle) ||
          item.summary.toLowerCase().includes(needle),
      )
    : byCat

  const visible = needle ? filtered : filtered.slice(0, limit)
  const remaining = Math.max(0, filtered.length - visible.length)

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <header className="flex flex-col gap-3 border-b border-border/75 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {hub.exploreTitle}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{hub.exploreSubtitle}</p>
          </div>
          <div className="relative w-full sm:w-60">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={hub.exploreSearch}
              aria-label={hub.exploreSearch}
              className="h-9 w-full rounded-lg border border-border/80 bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', ...CATEGORIES_IN_ORDER] as const).map((cat) => {
            const active = activeCat === cat
            const count =
              cat === 'all' ? items.length : items.filter((i) => i.category === cat).length
            const label = cat === 'all' ? m.community.allCategories : m.catalog.categories[cat]
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setActiveCat(cat)
                  setLimit(INITIAL_LIMIT)
                }}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? 'border-primary/50 bg-primary/14 text-primary'
                    : 'border-border/80 bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {label} ({count})
              </button>
            )
          })}
        </div>

        {visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {m.community.emptyTitle}
          </p>
        ) : (
          <ul className="divide-y divide-border/75 overflow-hidden rounded-xl border border-border/80 bg-card">
            {visible.map((entry) => {
              const joined = isJoined(entry.slug)
              const summary = m.catalog.componentCopy[entry.slug]?.summary ?? entry.summary
              return (
                <li
                  key={entry.slug}
                  className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-muted/45"
                >
                  <button
                    type="button"
                    onClick={() => onOpenComponent(entry.slug)}
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border/80 bg-muted font-mono text-[11px] font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    {monogramOf(entry.name)}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenComponent(entry.slug)}
                    className="flex min-w-0 flex-1 cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-2">
                      <span className="truncate font-mono text-sm font-semibold text-foreground hover:text-primary">
                        c/{entry.slug}
                      </span>
                      {entry.accessTier ? (
                        <span className="shrink-0 rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-primary">
                          {TIER_LABEL[entry.accessTier]}
                        </span>
                      ) : null}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{summary}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={joined}
                    onClick={() => onToggleJoin(entry.slug)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      joined
                        ? 'border border-border/85 bg-muted text-foreground hover:border-rose-500/40 hover:text-rose-500'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'
                    }`}
                  >
                    {joined ? hub.joinedAction : hub.joinAction}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {remaining > 0 ? (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setLimit((n) => n + 8)}
              className="cursor-pointer rounded-full border border-border/80 bg-card px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {hub.showMoreGroups(remaining)}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
