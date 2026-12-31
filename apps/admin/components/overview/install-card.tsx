'use client'

import type { AdminInstallStatsRange, AdminInstallStatsResponse } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useEffect, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { QUIET_BUTTON } from '../page-header'
import { Segmented } from '../segmented'
import { StudioSurface } from '../studio-surface'

const TOP_SHOWN = 5

/* Installs over a chosen UTC range: the total, where they came from, and the
   components installed most. */
export function InstallCard() {
  const t = useMessages().overview
  const locale = useLocale()
  const { source } = useAdminData()
  const [range, setRange] = useState<AdminInstallStatsRange>('7d')
  const [stats, setStats] = useState<AdminInstallStatsResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` only re-runs the request
  useEffect(() => {
    let stale = false
    setFailed(false)
    source
      .installStats(range)
      .then((next) => {
        if (!stale) setStats(next)
      })
      .catch(() => {
        if (!stale) setFailed(true)
      })
    return () => {
      stale = true
    }
  }, [source, range, attempt])

  const format = (value: number) => value.toLocaleString(locale)
  // Figures of another range are never shown under the chosen one.
  const current = stats?.range === range ? stats : null

  return (
    <StudioSurface className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">{t.installsTitle}</h2>
        <Segmented
          size="sm"
          label={t.installsRangeLabel}
          value={range}
          onChange={setRange}
          options={[
            { value: 'today', label: t.rangeToday },
            { value: 'yesterday', label: t.rangeYesterday },
            { value: '7d', label: t.range7d },
            { value: '30d', label: t.range30d },
          ]}
        />
      </div>
      {failed ? (
        <div className="flex flex-col items-center gap-3 py-8">
          <p role="alert" className="text-sm text-muted-foreground">
            {t.installsFailed}
          </p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className={QUIET_BUTTON}>
            {t.installsRetry}
          </button>
        </div>
      ) : current === null ? (
        <Skeleton className="mt-3 h-28 w-full rounded-xl" />
      ) : (
        <div className="mt-3 grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">{t.installsTotal}</p>
            <p className="font-mono text-4xl font-semibold text-foreground tabular-nums">
              {format(current.total)}
            </p>
            <dl className="flex gap-4 text-xs text-muted-foreground">
              {(['registry', 'shadcn'] as const).map((from) => (
                <div key={from} className="flex gap-1.5">
                  <dt>{from}</dt>
                  <dd className="font-mono text-foreground tabular-nums">
                    {format(current.bySource[from])}
                  </dd>
                </div>
              ))}
            </dl>
            {current.installers ? (
              <div className="mt-1 border-t border-border pt-2 text-xs text-muted-foreground">
                <p>{t.installersMonth}</p>
                <p className="font-mono text-xl font-semibold text-foreground tabular-nums">
                  {format(current.installers.thisMonth)}
                </p>
                {current.installers.lastMonth !== null ? (
                  <p>{t.installersLastMonth(format(current.installers.lastMonth))}</p>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{t.installsTop}</p>
            {current.byComponent.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">{t.installsEmpty}</p>
            ) : (
              <ol className="mt-1 divide-y divide-border">
                {current.byComponent.slice(0, TOP_SHOWN).map((row) => (
                  <li key={row.slug} className="flex justify-between gap-3 py-1.5 text-sm">
                    <span className="truncate text-foreground">{row.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {format(row.installs)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </StudioSurface>
  )
}
