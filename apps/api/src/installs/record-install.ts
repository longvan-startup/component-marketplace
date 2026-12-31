import { type DatabaseHandle, schema } from '@marketplace/db'
import { eq, sql } from 'drizzle-orm'

import { closePastMonths } from './monthly-installers'

const { components, componentInstallers, componentInstallHourly } = schema

/** Truncates a timestamp to the start of its UTC hour for hourly rollups. */
export function truncateToUtcHour(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), date.getUTCHours()),
  )
}

/**
 * Counts one install per installer, component and UTC day. `shadcn add` fetches
 * an item twice, so the second request finds the row already there and changes
 * nothing. Best-effort: a failed write never breaks the `200` response.
 */
export async function recordComponentInstall(
  db: DatabaseHandle,
  input: { componentId: string; installerKey: string; now: Date },
): Promise<void> {
  const { componentId, installerKey, now } = input
  try {
    const isNew = await db.db.transaction(async (tx) => {
      const added = await tx
        .insert(componentInstallers)
        .values({ day: now.toISOString().slice(0, 10), componentId, installerKey })
        .onConflictDoNothing()
        .returning({ componentId: componentInstallers.componentId })
      if (added.length === 0) return false

      await tx
        .update(components)
        .set({ installCount: sql`${components.installCount} + 1` })
        .where(eq(components.id, componentId))

      await tx
        .insert(componentInstallHourly)
        .values({ componentId, bucketHour: truncateToUtcHour(now), source: 'shadcn', count: 1 })
        .onConflictDoUpdate({
          target: [
            componentInstallHourly.componentId,
            componentInstallHourly.bucketHour,
            componentInstallHourly.source,
          ],
          set: { count: sql`${componentInstallHourly.count} + 1` },
        })
      return true
    })
    if (isNew) await closePastMonths(db, now)
  } catch {
    // Best-effort telemetry: ignore transient DB write failures.
  }
}
