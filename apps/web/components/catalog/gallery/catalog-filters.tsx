'use client'

/**
 * Unified Studio Filter Dock for /components: instant zero-latency category
 * and tier segmented controls with synchronized counts, spring-sliding active
 * pills, gliding hover highlights, and count-change micro-pulses.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { useEffect, useRef } from 'react'
import { CATEGORIES_IN_ORDER } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import type { CategoryCounts, TierFilter } from './catalog-filter-state'
import { useTabDockMotion } from './use-tab-dock-motion'

const CATEGORY_FILTERS: readonly (CatalogCategory | undefined)[] = [
  undefined,
  ...CATEGORIES_IN_ORDER,
]

export function CatalogFilters({
  activeCategory,
  counts,
  tier,
  savedCount = 0,
  onCategoryChange,
  onTierChange,
}: {
  activeCategory?: CatalogCategory
  counts: CategoryCounts
  tier: TierFilter
  savedCount?: number
  onCategoryChange: (category?: CatalogCategory) => void
  onTierChange: (tier: TierFilter) => void
}) {
  const m = useMessages().catalog
  const catDockRef = useRef<HTMLDivElement>(null)
  const catPillRef = useRef<HTMLSpanElement>(null)
  const catHoverRef = useRef<HTMLSpanElement>(null)
  const tierDockRef = useRef<HTMLDivElement>(null)
  const tierPillRef = useRef<HTMLSpanElement>(null)
  const tierHoverRef = useRef<HTMLSpanElement>(null)
  const prevCountsRef = useRef<CategoryCounts>(counts)

  const catMotion = useTabDockMotion(
    catDockRef,
    catPillRef,
    catHoverRef,
    activeCategory ?? 'all',
    'data-cat-tab',
  )
  const tierMotion = useTabDockMotion(tierDockRef, tierPillRef, tierHoverRef, tier, 'data-tier-tab')

  useEffect(() => {
    const prev = prevCountsRef.current
    prevCountsRef.current = counts
    const dock = catDockRef.current
    const gsap = catMotion.gsapRef.current
    if (!dock || !gsap) return
    const keys = ['all', ...CATEGORIES_IN_ORDER] as const
    const changed = keys.filter((key) => prev[key] !== counts[key])
    if (changed.length === 0) return
    const badges = changed
      .map((key) => dock.querySelector<HTMLElement>(`[data-cat-count="${key}"]`))
      .filter((el): el is HTMLElement => el !== null)
    if (badges.length) {
      gsap.fromTo(
        badges,
        { scale: 1.2 },
        { scale: 1, duration: 0.24, ease: 'back.out(2)', stagger: 0.025, overwrite: 'auto' },
      )
    }
  }, [counts, catMotion.gsapRef])

  const tiers: readonly { id: TierFilter; label: string; badge?: number }[] = [
    { id: 'all', label: m.tierAll },
    { id: 'free', label: m.tierFree },
    { id: 'pro', label: m.tierPro },
    { id: 'saved', label: m.tierSaved, badge: savedCount },
  ]

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <nav aria-label={m.filterLabel} className="min-w-0">
        <div
          ref={catDockRef}
          onPointerLeave={catMotion.onDockLeave}
          className="relative inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xs"
        >
          <span
            ref={catHoverRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-xl bg-muted/85 opacity-0 will-change-transform"
          />
          <span
            ref={catPillRef}
            aria-hidden="true"
            data-cat-pill=""
            className="pointer-events-none absolute left-0 top-0 overflow-hidden rounded-xl bg-primary opacity-0 shadow-xs will-change-transform"
          >
            <span
              data-pill-sheen=""
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-20 bg-linear-to-r from-transparent via-white/40 to-transparent opacity-0"
            />
          </span>
          {CATEGORY_FILTERS.map((category) => {
            const key = category ?? 'all'
            const active = category === activeCategory
            const count = category ? counts[category] : counts.all
            return (
              <button
                key={key}
                type="button"
                data-cat-tab={key}
                aria-pressed={active}
                onPointerEnter={catMotion.onItemEnter}
                onClick={() => onCategoryChange(category)}
                className={`relative z-10 inline-flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-medium transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{category ? m.categories[category] : m.all}</span>
                <span
                  data-cat-count={key}
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                    active
                      ? 'bg-primary-foreground/18 text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <fieldset className="min-w-0">
        <legend className="sr-only">{m.tierLabel}</legend>
        <div
          ref={tierDockRef}
          onPointerLeave={tierMotion.onDockLeave}
          className="relative inline-flex w-fit items-center gap-1 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xs"
        >
          <span
            ref={tierHoverRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-xl bg-muted/85 opacity-0 will-change-transform"
          />
          <span
            ref={tierPillRef}
            aria-hidden="true"
            data-tier-pill=""
            className="pointer-events-none absolute left-0 top-0 overflow-hidden rounded-xl bg-foreground opacity-0 shadow-xs will-change-transform"
          >
            <span
              data-pill-sheen=""
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-20 bg-linear-to-r from-transparent via-background/30 to-transparent opacity-0"
            />
          </span>
          {tiers.map((entry) => {
            const active = tier === entry.id
            return (
              <button
                key={entry.id}
                type="button"
                data-tier-tab={entry.id}
                aria-pressed={active}
                onPointerEnter={tierMotion.onItemEnter}
                onClick={() => onTierChange(entry.id)}
                className={`relative z-10 inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm ${
                  active ? 'text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {entry.id === 'saved' ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill={active || (entry.badge ?? 0) > 0 ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    className={`size-3.5 shrink-0 ${
                      active ? 'text-rose-400' : (entry.badge ?? 0) > 0 ? 'text-rose-500' : ''
                    }`}
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                ) : null}
                <span>{entry.label}</span>
                {entry.id === 'saved' && (entry.badge ?? 0) > 0 ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      active ? 'bg-background/18 text-background' : 'bg-rose-500/12 text-rose-500'
                    }`}
                  >
                    {entry.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
