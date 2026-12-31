import { type DatabaseHandle, schema } from '@marketplace/db'
import type { AdminInstallers } from '@marketplace/shared'
import { countDistinct, eq, gte, lt, sql } from 'drizzle-orm'

const { componentInstallers, installerMonthlyTotals } = schema

/** First day of the UTC month `offset` months away from `date`, as `YYYY-MM-DD`. */
export function utcMonthStart(date: Date, offset = 0): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1))
    .toISOString()
    .slice(0, 10)
}

/**
 * Turns the installer keys of past months into one total per month, then deletes
 * them. Runs on the first install or stats read of a new month; the primary key
 * starts with `day`, so it finds nothing quickly the rest of the time.
 */
export async function closePastMonths(db: DatabaseHandle, now: Date): Promise<void> {
  const past = lt(componentInstallers.day, utcMonthStart(now))
  const month = sql<string>`date_trunc('month', ${componentInstallers.day})::date`
  await db.db.transaction(async (tx) => {
    const totals = await tx
      .select({ month, installers: countDistinct(componentInstallers.installerKey) })
      .from(componentInstallers)
      .where(past)
      .groupBy(month)
    if (totals.length === 0) return
    await tx.insert(installerMonthlyTotals).values(totals).onConflictDoNothing()
    await tx.delete(componentInstallers).where(past)
  })
}

/** People who installed anything this UTC month, and the closed total of the last one. */
export async function getMonthlyInstallers(
  db: DatabaseHandle,
  now: Date,
): Promise<AdminInstallers> {
  await closePastMonths(db, now)
  const [current, previous] = await Promise.all([
    db.db
      .select({ value: countDistinct(componentInstallers.installerKey) })
      .from(componentInstallers)
      .where(gte(componentInstallers.day, utcMonthStart(now))),
    db.db
      .select({ value: installerMonthlyTotals.installers })
      .from(installerMonthlyTotals)
      .where(eq(installerMonthlyTotals.month, utcMonthStart(now, -1))),
  ])
  return { thisMonth: current[0]?.value ?? 0, lastMonth: previous[0]?.value ?? null }
}
