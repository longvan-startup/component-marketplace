/**
 * @marketplace/db — Drizzle client factory (PostgreSQL qua postgres.js).
 * Dùng chung cho api (và web server-side sau này).
 */

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from './schema'

export type {
  Component,
  NewComponent,
  NewSubscription,
  NewUser,
  Subscription,
  User,
} from './schema'
export { schema }

export type Database = PostgresJsDatabase<typeof schema>

/** Handle đóng rõ nghĩa: API dùng trong graceful shutdown (#29). */
export interface DatabaseHandle {
  db: Database
  /** Kết thúc postgres.js client (pool) — chờ tối đa `timeout` giây. */
  close: (options?: { timeout?: number }) => Promise<void>
}

/**
 * Tạo db + client KÈOM handle đóng. API dùng variant này để shutdown có thể
 * `close()`: SIGTERM = ngừng nhận request mới, `server.close()` drain xong,
 * `pool.end()` sau cùng — không rớt request đang chạy.
 *
 * `connect_timeout` (s) giới hạn thời gian chờ connect lần đầu — nhờ vậy
 * `/health/db` với host sai trả `unreachable` nhanh thay vì treo pool.
 */
export function createDbHandle(
  url: string,
  clientOptions?: { connectTimeout?: number; max?: number },
): DatabaseHandle {
  // Issue #206: trên Vercel (serverless) dùng 1 kết nối để tránh cạn pool.
  const max =
    clientOptions?.max ??
    ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.VERCEL
      ? 1
      : undefined)
  const client = postgres(url, {
    connect_timeout: clientOptions?.connectTimeout,
    ...(max !== undefined ? { max } : {}),
  })
  const db = drizzle(client, { schema })
  return {
    db,
    close: (options) => client.end({ timeout: options?.timeout ?? 5 }).then(() => undefined),
  }
}

/** Tạo Drizzle DB instance từ connection string (backward compatible). */
export function createDb(url: string, clientOptions?: { connectTimeout?: number }): Database {
  return createDbHandle(url, clientOptions).db
}

/**
 * Drizzle migration journal — expected `created_at` timestamps (the `when`
 * values in `drizzle/meta/_journal.json`). Used by `/health/db` to detect a
 * database that is reachable but has pending migrations.
 *
 * Regenerate this list whenever a new migration is added (`bun run db:generate`
 * then append the new `when` value from the journal).
 */
export const EXPECTED_MIGRATION_WHENS: readonly number[] = [
  1792578271271, 1792638551732, 1793332563070, 1793849860724, 1793864599338, 1793972231715,
  1794406187860, 1795354558923, 1796005608412, 1796005765929,
]
