'use client'

import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
/**
 * Progressive 21st.dev-style catalog reveal veil. Renders a soft blurred teaser
 * row of upcoming components fading smoothly into the page background with
 * explicit Load More / Show All actions so the initial DOM stays lightweight.
 */
import type { CatalogItem } from '../../../../features/catalog/catalog-source'
import { useMessages } from '../../../../i18n/client'
import { CatalogStage } from '../catalog-stage'

export function CatalogRevealVeil({
  teasers,
  remaining,
  stepSize,
  total,
  proOnly = false,
  onLoadMore,
  onShowAll,
}: {
  teasers: readonly CatalogItem[]
  remaining: number
  stepSize: number
  total: number
  proOnly?: boolean
  onLoadMore: () => void
  onShowAll: () => void
}) {
  const m = useMessages().catalog
  const nextBatch = Math.min(stepSize, remaining)

  return (
    <div data-catalog-veil="" className="relative isolate -mt-1 overflow-hidden pt-1">
      {/* Non-interactive blurred teaser strip of the next batch */}
      <div
        aria-hidden="true"
        data-parity="off"
        className="pointer-events-none grid max-h-[250px] select-none grid-cols-1 gap-6 overflow-hidden opacity-65 blur-[3px] sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
      >
        {teasers.map((item) => (
          <div
            key={item.id}
            className="relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[24px] border border-border/60 bg-zinc-950"
          >
            <CatalogStage item={item} inset="overlay" lazy animate={false} />
            {item.accessTier === 'pro' ? (
              <div className="relative z-10 flex justify-end p-3.5">
                <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  {TIER_LABEL.pro}
                </span>
              </div>
            ) : null}
            <div className="relative z-10 mt-auto bg-linear-to-t from-zinc-950 via-zinc-950/90 to-transparent px-4 pb-4 pt-12">
              <p className="truncate text-sm font-semibold text-white/90">{item.name}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Seamless fade veil into the page background (works in both Light & Dark) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/5 via-background/80 to-background"
      />

      {/* Centered reveal CTA */}
      <div className="absolute inset-x-0 bottom-4 z-10 flex flex-col items-center gap-3 px-4 text-center sm:bottom-6">
        <div className="flex flex-col items-center gap-1">
          <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {proOnly ? m.revealProTitle(remaining) : m.revealTitle(remaining)}
          </h3>
          <p className="max-w-md text-xs leading-5 text-muted-foreground sm:text-sm">
            {proOnly ? m.revealProHint : m.revealHint}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            data-catalog-load-more=""
            onClick={onLoadMore}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          >
            {proOnly ? m.loadMorePro(nextBatch) : m.loadMore(nextBatch)}
          </button>
          <button
            type="button"
            data-catalog-show-all=""
            onClick={onShowAll}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          >
            {m.showAll(total)}
          </button>
        </div>
      </div>
    </div>
  )
}
