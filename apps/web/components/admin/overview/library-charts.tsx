import type { AdminStats } from '../../../features/admin/admin-stats'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { StudioSurface } from '../studio-surface'

const CALIPER_TICKS = Array.from({ length: 17 }, (_, index) => index)

/* Category inventory rendered as calibrated vernier caliper tracks with a
   machined cursor marking each category's live published ratio, paired with
   an engraved architectural Free / Pro tier split strip below. */
export function CategoryBars({ stats }: { stats: AdminStats }) {
  const m = useMessages()
  const t = m.admin.overview
  const max = Math.max(1, ...stats.byCategory.map((row) => row.count))
  const freeShare = stats.total ? (stats.free / stats.total) * 100 : 0

  return (
    <StudioSurface className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/35 px-5 py-3">
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {t.byCategory}
        </h2>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{stats.total}</span>
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5">
        <ul className="flex flex-col gap-4">
          {stats.byCategory.map((row) => {
            const totalPct = (row.count / max) * 100
            const livePct = (row.published / max) * 100
            const liveShare = row.count ? Math.round((row.published / row.count) * 100) : 0
            return (
              <li key={row.category} className="group flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-foreground">
                    {m.catalog.categories[row.category]}
                  </span>
                  <span className="inline-flex items-baseline gap-2 font-mono text-xs tabular-nums text-muted-foreground">
                    <span>
                      {row.count} · {t.publishedCount(row.published)}
                    </span>
                    <span className="rounded-[4px] border border-border bg-muted px-1.5 py-px text-[10px] text-foreground">
                      {liveShare}%
                    </span>
                  </span>
                </div>
                <div className="relative flex h-6 items-center overflow-hidden rounded-md border border-border/80 bg-muted/70 px-1 [[data-theme=dark]_&]:bg-background">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 bottom-0 flex justify-between"
                  >
                    {CALIPER_TICKS.map((tick) => (
                      <span
                        key={tick}
                        className={`w-px bg-border ${tick % 4 === 0 ? 'h-2.5' : 'h-1.5'}`}
                      />
                    ))}
                  </div>
                  <div className="relative h-2.5 w-full overflow-hidden rounded-[2px]">
                    <div
                      data-bar
                      className="absolute inset-y-0 left-0 origin-left bg-foreground/20 transition-[width] duration-500"
                      style={{ width: `${totalPct}%` }}
                    />
                    <div
                      data-bar
                      className="absolute inset-y-0 left-0 origin-left bg-accent transition-[width] duration-500"
                      style={{ width: `${livePct}%` }}
                    />
                  </div>
                  {row.published > 0 ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0.5 bottom-0.5 w-[2px] -translate-x-1/2 rounded-xs bg-foreground shadow-xs transition-[left] duration-500"
                      style={{ left: `calc(${livePct}% * 0.96 + 2%)` }}
                    />
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
        <div className="mt-auto flex flex-col gap-2.5 border-t border-border pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {t.tierSplit}
            </h3>
            <span className="font-mono text-xs tabular-nums text-foreground">
              {TIER_LABEL.free} {stats.free} · {TIER_LABEL.pro} {stats.pro}
            </span>
          </div>
          <div className="flex h-3.5 gap-1 overflow-hidden rounded-[4px] border border-border/80 bg-muted p-0.5 [[data-theme=dark]_&]:bg-background">
            {stats.free > 0 ? (
              <div
                data-bar
                className="origin-left rounded-[2px] bg-foreground/30 transition-[width] duration-500"
                style={{ width: `${freeShare}%` }}
              />
            ) : null}
            {stats.pro > 0 ? (
              <div
                data-bar
                className="flex-1 origin-left rounded-[2px] bg-primary"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, transparent 0 4px, rgba(255,255,255,0.16) 4px 6px)',
                }}
              />
            ) : null}
          </div>
        </div>
      </div>
    </StudioSurface>
  )
}
