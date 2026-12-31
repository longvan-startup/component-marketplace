import { type DatabaseHandle, schema } from '@marketplace/db'
import type {
  AdminInstallStatsByComponent,
  AdminInstallStatsRange,
  AdminInstallStatsResponse,
  AdminInstallStatsSeriesPoint,
  ComponentInstallSource,
} from '@marketplace/shared'
import { and, desc, eq, gte, lt, sql } from 'drizzle-orm'

import { getMonthlyInstallers } from '../installs/monthly-installers'

const { componentInstallHourly, components } = schema

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

export interface InstallStatsWindow {
  start: Date
  end: Date
  granularity: 'hour' | 'day'
  buckets: Date[]
}

/** Resolves UTC half-open window [start, end) and expected zero-fill buckets. */
export function resolveInstallStatsWindow(
  range: AdminInstallStatsRange,
  now: Date,
): InstallStatsWindow {
  const todayStart = startOfUtcDay(now)

  if (range === 'today' || range === 'yesterday') {
    const start = range === 'today' ? todayStart : new Date(todayStart.getTime() - DAY_MS)
    const end = new Date(start.getTime() + DAY_MS)
    const buckets = Array.from(
      { length: 24 },
      (_, hour) => new Date(start.getTime() + hour * HOUR_MS),
    )
    return { start, end, granularity: 'hour', buckets }
  }

  const days = range === '7d' ? 7 : 30
  const start = new Date(todayStart.getTime() - (days - 1) * DAY_MS)
  const end = new Date(todayStart.getTime() + DAY_MS)
  const buckets = Array.from({ length: days }, (_, day) => new Date(start.getTime() + day * DAY_MS))
  return { start, end, granularity: 'day', buckets }
}

/** Zero-fills missing UTC hour/day buckets and computes total installs across the window. */
export function buildInstallStatsSeries(
  buckets: Date[],
  rows: Array<{ bucket: Date | string; count: number }>,
): { series: AdminInstallStatsSeriesPoint[]; total: number } {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const key = new Date(row.bucket).toISOString()
    counts.set(key, (counts.get(key) ?? 0) + Number(row.count))
  }

  let total = 0
  const series = buckets.map((bucket) => {
    const iso = bucket.toISOString()
    const count = counts.get(iso) ?? 0
    total += count
    return { bucket: iso, count }
  })

  return { series, total }
}

/** Queries hourly install rollups for `/admin/stats/installs` in UTC. */
export async function getAdminInstallStats(
  db: DatabaseHandle,
  range: AdminInstallStatsRange,
  now: Date,
): Promise<AdminInstallStatsResponse> {
  const window = resolveInstallStatsWindow(range, now)
  const bucketExpr =
    window.granularity === 'hour'
      ? componentInstallHourly.bucketHour
      : sql<Date>`date_trunc('day', ${componentInstallHourly.bucketHour} AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`

  const where = and(
    gte(componentInstallHourly.bucketHour, window.start),
    lt(componentInstallHourly.bucketHour, window.end),
  )

  const [seriesRows, sourceRows, componentRows, installers] = await Promise.all([
    db.db
      .select({
        bucket: bucketExpr,
        count: sql<number>`sum(${componentInstallHourly.count})::int`,
      })
      .from(componentInstallHourly)
      .where(where)
      .groupBy(bucketExpr),
    db.db
      .select({
        source: componentInstallHourly.source,
        count: sql<number>`sum(${componentInstallHourly.count})::int`,
      })
      .from(componentInstallHourly)
      .where(where)
      .groupBy(componentInstallHourly.source),
    db.db
      .select({
        slug: components.slug,
        name: components.name,
        installs: sql<number>`sum(${componentInstallHourly.count})::int`,
      })
      .from(componentInstallHourly)
      .innerJoin(components, eq(componentInstallHourly.componentId, components.id))
      .where(where)
      .groupBy(components.id, components.slug, components.name)
      .orderBy(desc(sql`sum(${componentInstallHourly.count})`), components.slug),
    getMonthlyInstallers(db, now),
  ])

  const { series, total } = buildInstallStatsSeries(window.buckets, seriesRows)
  const bySource: Record<ComponentInstallSource, number> = { registry: 0, shadcn: 0 }
  for (const row of sourceRows) {
    bySource[row.source] = Number(row.count)
  }

  const byComponent: AdminInstallStatsByComponent[] = componentRows.map((row) => ({
    slug: row.slug,
    name: row.name,
    installs: Number(row.installs),
  }))

  return {
    range,
    granularity: window.granularity,
    timezone: 'UTC',
    total,
    bySource,
    series,
    byComponent,
    installers,
  }
}
