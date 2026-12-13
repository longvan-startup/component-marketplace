import type { AdminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { SplitFlapCounter, StudioSurface } from '../studio-surface'

/* Four machined KPI deck modules with Solari split-flap mechanical counters,
   calibrated proportion tracks, and pointer-tracking hairline bevel borders. */
export function StatCards({ stats }: { stats: AdminStats }) {
  const t = useMessages().admin.overview
  const percent = (part: number) => (stats.total ? Math.round((part / stats.total) * 100) : 0)
  const cells = [
    {
      key: 'total',
      index: '01',
      label: t.statTotal,
      value: stats.total,
      hint: t.publishedCount(stats.published),
      ratio: percent(stats.published),
      marker: 'bg-foreground',
      bar: 'bg-foreground',
    },
    {
      key: 'published',
      index: '02',
      label: t.statPublished,
      value: stats.published,
      hint: t.shareOfTotal(percent(stats.published)),
      ratio: percent(stats.published),
      marker: 'bg-accent',
      bar: 'bg-accent',
    },
    {
      key: 'drafts',
      index: '03',
      label: t.statDrafts,
      value: stats.drafts,
      hint: t.shareOfTotal(percent(stats.drafts)),
      ratio: percent(stats.drafts),
      marker: 'border border-muted-foreground bg-transparent',
      bar: 'bg-muted-foreground/65',
    },
    {
      key: 'pro',
      index: '04',
      label: t.statPro,
      value: stats.pro,
      hint: t.shareOfTotal(percent(stats.pro)),
      ratio: percent(stats.pro),
      marker: 'bg-primary',
      bar: 'bg-primary',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {cells.map(({ key, index, label, value, hint, ratio, marker, bar }) => (
        <StudioSurface key={key} className="flex flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              {label}
            </p>
            <span aria-hidden="true" className="inline-flex items-center gap-1.5">
              <span className={`size-2 rounded-[2px] ${marker}`} />
              <span className="font-mono text-[10px] text-muted-foreground/70">{index}</span>
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <SplitFlapCounter value={value} minDigits={2} size="md" />
            <div className="flex flex-col gap-1.5">
              <p className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">{hint}</p>
              <div
                aria-hidden="true"
                className="h-[3px] w-full overflow-hidden rounded-[1px] bg-muted"
              >
                <div
                  data-bar
                  className={`h-full origin-left ${bar}`}
                  style={{ width: `${Math.max(ratio, value > 0 ? 5 : 0)}%` }}
                />
              </div>
            </div>
          </div>
        </StudioSurface>
      ))}
    </div>
  )
}
