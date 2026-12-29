/**
 * Checks that every migration in this checkout is recorded in the database.
 * It runs right after `db:migrate`. `/health/db` cannot do this at that point:
 * the live API still has the previous release's list, so it reports `connected`
 * even when the newest migration is missing.
 */
import { createDbHandle, EXPECTED_MIGRATION_WHENS } from '@marketplace/db'

/** The expected `when` values that no applied migration carries. */
export function missingMigrations(
  expected: readonly number[],
  applied: Iterable<number>,
): readonly number[] {
  const seen = new Set(applied)
  return expected.filter((when) => !seen.has(when))
}

async function readAppliedMigrations(databaseUrl: string): Promise<number[]> {
  const handle = createDbHandle(databaseUrl, { connectTimeout: 15, max: 1 })
  try {
    const rows = await handle.db.execute<{ created_at: string }>(
      'SELECT created_at FROM drizzle.__drizzle_migrations',
    )
    return rows.map((row) => Number(row.created_at))
  } finally {
    await handle.close()
  }
}

if (import.meta.main) {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('::error::DATABASE_URL is required')
    process.exit(1)
  }
  let applied: number[]
  try {
    applied = await readAppliedMigrations(databaseUrl)
  } catch {
    // The driver error can name the host, so it stays out of the log.
    console.error('::error::Could not read the migration journal from the database.')
    process.exit(1)
  }
  const missing = missingMigrations(EXPECTED_MIGRATION_WHENS, applied)
  if (missing.length > 0) {
    console.error(
      `::error::The database is missing ${missing.length} migration(s). Find these "when" values in packages/db/drizzle/meta/_journal.json: ${missing.join(', ')}`,
    )
    process.exit(1)
  }
  console.log(`PASS: all ${EXPECTED_MIGRATION_WHENS.length} migrations are in the database`)
}
