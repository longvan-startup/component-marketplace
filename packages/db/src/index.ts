/**
 * @marketplace/db — Drizzle client factory (PostgreSQL qua postgres.js).
 * Dùng chung cho api (và web server-side sau này).
 */

import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from './schema'

export type {
  ChatChannel,
  ChatMessage,
  ChatReadState,
  Component,
  ComponentInstallHourly,
  DeviceAuthorizationCode,
  ForumCategory,
  ForumReaction,
  ForumReply,
  ForumThread,
  NewChatChannel,
  NewChatMessage,
  NewChatReadState,
  NewComponent,
  NewComponentInstallHourly,
  NewDeviceAuthorizationCode,
  NewForumCategory,
  NewForumReaction,
  NewForumReply,
  NewForumThread,
  NewPersonalAccessToken,
  NewSubscription,
  NewUser,
  NewUserFavoriteComponent,
  NewUserJoinedComponent,
  PersonalAccessToken,
  Subscription,
  User,
  UserFavoriteComponent,
  UserJoinedComponent,
} from './schema'
export { schema }

export type Database = PostgresJsDatabase<typeof schema>

/** Handle đóng rõ nghĩa: API dùng trong graceful shutdown (#29). */
export interface DatabaseHandle {
  db: Database
  /** Kết thúc postgres.js client (pool) — chờ tối đa `timeout` giây. */
  close: (options?: { timeout?: number }) => Promise<void>
}

export interface PoolClientOptions {
  connectTimeout?: number
  max?: number
  /** Seconds before an idle connection is closed. Ignored on Vercel. */
  idleTimeout?: number
}

/**
 * Vercel stays at one connection (#206) even if the caller asks for more.
 * A long-running host passes `max` and `idleTimeout`; unset means the driver default.
 */
export function resolvePoolClientOptions(
  clientOptions: PoolClientOptions | undefined,
  env: { VERCEL?: string | undefined },
): { connect_timeout?: number; max?: number; idle_timeout?: number } {
  const onVercel = Boolean(env.VERCEL)
  const max = onVercel ? 1 : clientOptions?.max
  const idleTimeout = onVercel ? undefined : clientOptions?.idleTimeout
  return {
    ...(clientOptions?.connectTimeout !== undefined
      ? { connect_timeout: clientOptions.connectTimeout }
      : {}),
    ...(max !== undefined ? { max } : {}),
    ...(idleTimeout !== undefined ? { idle_timeout: idleTimeout } : {}),
  }
}

/**
 * Tạo db + client KÈOM handle đóng. API dùng variant này để shutdown có thể
 * `close()`: SIGTERM = ngừng nhận request mới, `server.close()` drain xong,
 * `pool.end()` sau cùng — không rớt request đang chạy.
 *
 * `connect_timeout` (s) giới hạn thời gian chờ connect lần đầu — nhờ vậy
 * `/health/db` với host sai trả `unreachable` nhanh thay vì treo pool.
 */
export function createDbHandle(url: string, clientOptions?: PoolClientOptions): DatabaseHandle {
  const vercel = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
    ?.env?.VERCEL
  const client = postgres(url, resolvePoolClientOptions(clientOptions, { VERCEL: vercel }))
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
  1794406187860, 1795354558923, 1796005608412, 1796005765929, 1796094792008, 1796550728699,
  1797147563668, 1797158644955, 1797236926072, 1797844483231, 1797907414046, 1797907421436,
  1797911300821, 1798079247310, 1798165488694, 1798171653017, 1798173891830, 1798275871900,
  1798381631956, 1798701916928, 1798824298439, 1798863847931,
]
