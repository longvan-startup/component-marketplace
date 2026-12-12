import type { AdminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { CountNumber, GlassPanel } from './glass-panel'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/* Published share as a glowing ring. The arc is a token gradient; later changes
   slide along it with a CSS transition. */
export function ShareRing({ stats }: { stats: AdminStats }) {
  const t = useMessages().admin.overview
  const percent = Math.round(stats.publishedShare * 100)
  return (
    <GlassPanel className="flex flex-col gap-4">
      <h2 className="text-sm font-medium text-muted-foreground">{t.publishedShare}</h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="relative size-40">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="admin-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--color-primary-light)" />
                <stop offset="100%" stopColor="var(--color-primary)" />
              </linearGradient>
            </defs>
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              className="stroke-muted"
            />
            <circle
              data-ring
              data-full={CIRCUMFERENCE}
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              stroke="url(#admin-ring)"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - stats.publishedShare)}
              className="transition-[stroke-dashoffset] duration-700 ease-out drop-shadow-[0_0_10px_var(--color-primary)]"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-semibold tracking-tight text-foreground">
              <CountNumber value={percent} />%
            </span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          {t.publishedOf(stats.published, stats.total)}
        </p>
      </div>
    </GlassPanel>
  )
}

/* Components per category, with the published part as a brighter inner bar. */
export function CategoryBars({ stats }: { stats: AdminStats }) {
  const m = useMessages()
  const t = m.admin.overview
  const max = Math.max(1, ...stats.byCategory.map((row) => row.count))
  const freeShare = stats.total ? (stats.free / stats.total) * 100 : 0
  return (
    <GlassPanel className="flex flex-col gap-5">
      <h2 className="text-sm font-medium text-muted-foreground">{t.byCategory}</h2>
      <ul className="flex flex-col gap-4">
        {stats.byCategory.map((row) => (
          <li key={row.category} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-foreground">
                {m.catalog.categories[row.category]}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {row.count} · {t.publishedCount(row.published)}
              </span>
            </div>
            <div className="relative h-2.5 overflow-hidden rounded-full bg-muted/80">
              <div
                data-bar
                className="absolute inset-y-0 left-0 origin-left rounded-full bg-primary/30 transition-[width] duration-700"
                style={{ width: `${(row.count / max) * 100}%` }}
              />
              <div
                data-bar
                className="absolute inset-y-0 left-0 origin-left rounded-full bg-gradient-to-r from-primary-light to-primary transition-[width] duration-700"
                style={{ width: `${(row.published / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-2 border-t border-border/60 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-medium text-muted-foreground">{t.tierSplit}</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            Free {stats.free} · Pro {stats.pro}
          </span>
        </div>
        <div className="flex h-2.5 gap-1 overflow-hidden rounded-full">
          <div
            data-bar
            className="origin-left rounded-full bg-muted-foreground/40 transition-[width] duration-700"
            style={{ width: `${freeShare}%` }}
          />
          <div data-bar className="flex-1 origin-left rounded-full bg-accent" />
        </div>
      </div>
    </GlassPanel>
  )
}
