'use client'

/**
 * Curated right-rail "Popular Communities" directory shown on the main Feed:
 * category-tinted component medallions, real active thread counts, quick Join
 * toggles, and a clean bottom CTA into ExploreGroupsPane.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import type { ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

const MEDALLION: Record<CatalogCategory, string> = {
  animation: 'border-violet-500/35 bg-violet-500/15 text-foreground',
  'react-component': 'border-sky-500/35 bg-sky-500/15 text-foreground',
  tool: 'border-emerald-500/35 bg-emerald-500/15 text-foreground',
}

function monogramOf(name: string): string {
  const words = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function PopularGroupsRail({
  items,
  threads,
  isJoined,
  onToggleJoin,
  onOpenComponent,
  onOpenExplore,
}: {
  items: readonly CatalogItem[]
  threads: readonly ThreadSummary[]
  isJoined: (slug: string) => boolean
  onToggleJoin: (slug: string) => void
  onOpenComponent: (slug: string) => void
  onOpenExplore: () => void
}) {
  const m = useMessages()
  const hub = m.community.hub

  const threadCounts = new Map<string, number>()
  for (const t of threads) {
    if (t.componentSlug) {
      threadCounts.set(t.componentSlug, (threadCounts.get(t.componentSlug) ?? 0) + 1)
    }
  }

  const ranked = [...items]
    .sort((a, b) => (threadCounts.get(b.slug) ?? 0) - (threadCounts.get(a.slug) ?? 0))
    .slice(0, 5)

  return (
    <aside
      aria-label={hub.popularHeading}
      className="flex h-full w-full flex-col gap-4 overflow-y-auto border-l border-border/75 bg-muted/20 p-4"
    >
      <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs">
        <div className="border-b border-border/70 px-4 py-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {hub.popularHeading}
          </h2>
        </div>

        <ul className="divide-y divide-border/60">
          {ranked.map((entry) => {
            const joined = isJoined(entry.slug)
            return (
              <li
                key={entry.slug}
                className="flex items-center gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-muted/40"
              >
                <button
                  type="button"
                  onClick={() => onOpenComponent(entry.slug)}
                  className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-xl border font-mono text-[10px] font-semibold transition-transform active:scale-95 ${MEDALLION[entry.category]}`}
                >
                  {monogramOf(entry.name)}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenComponent(entry.slug)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="truncate font-mono text-xs font-semibold text-foreground hover:text-primary">
                    c/{entry.slug}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {m.catalog.categories[entry.category]}
                    {entry.accessTier ? ` · ${TIER_LABEL[entry.accessTier]}` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={joined}
                  onClick={() => onToggleJoin(entry.slug)}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    joined
                      ? 'border border-border/85 bg-muted text-foreground hover:border-rose-500/45 hover:text-rose-500'
                      : 'bg-primary/14 text-primary hover:bg-primary hover:text-primary-foreground'
                  }`}
                >
                  {joined ? hub.joinedAction : hub.joinAction}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="border-t border-border/70 bg-muted/25 p-3">
          <button
            type="button"
            onClick={onOpenExplore}
            className="w-full cursor-pointer rounded-xl border border-border/80 bg-background py-2 text-center text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {hub.seeAllGroups}
          </button>
        </div>
      </section>
    </aside>
  )
}
