import { createHash, randomBytes } from 'node:crypto'
import {
  type Database,
  type DatabaseHandle,
  type PersonalAccessToken,
  schema,
} from '@marketplace/db'
import type { PatItem } from '@marketplace/shared'
import { and, desc, eq, isNull } from 'drizzle-orm'

const { personalAccessTokens, users } = schema

const PAT_PREFIX = 'cmp_pat_'
const PAT_RANDOM_BYTES = 24
const DISPLAY_PREFIX_LENGTH = 16
const MS_PER_DAY = 24 * 60 * 60 * 1000

export interface AuthenticatedPatUser {
  userId: string
  role: 'user' | 'seller' | 'admin'
}

/** Hashes a raw Personal Access Token with SHA-256 (lowercase hex). */
export function hashPersonalAccessToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}

/** Extracts a Bearer token from an Authorization header value, or returns null. */
export function parseBearerToken(headerValue: unknown): string | null {
  if (typeof headerValue !== 'string') return null
  const match = /^\s*Bearer\s+(\S+)\s*$/i.exec(headerValue)
  return match?.[1] ?? null
}

function toPatItem(row: PersonalAccessToken): PatItem {
  return {
    id: row.id,
    name: row.name,
    tokenPrefix: row.tokenPrefix,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }
}

/** Inserts a new Personal Access Token using a Drizzle database or transaction executor. */
export async function insertPersonalAccessToken(
  executor: Pick<Database, 'insert'>,
  userId: string,
  input: { name: string; expiresInDays?: number },
  now: Date,
): Promise<{ item: PatItem; token: string }> {
  const rawToken = `${PAT_PREFIX}${randomBytes(PAT_RANDOM_BYTES).toString('hex')}`
  const tokenPrefix = rawToken.slice(0, DISPLAY_PREFIX_LENGTH)
  const tokenHash = hashPersonalAccessToken(rawToken)
  const expiresAt =
    input.expiresInDays !== undefined
      ? new Date(now.getTime() + input.expiresInDays * MS_PER_DAY)
      : null

  const [created] = await executor
    .insert(personalAccessTokens)
    .values({
      userId,
      name: input.name,
      tokenPrefix,
      tokenHash,
      expiresAt,
      createdAt: now,
    })
    .returning()

  if (!created) {
    throw new Error('Failed to insert personal access token')
  }

  return { item: toPatItem(created), token: rawToken }
}

/** Creates a new Personal Access Token, storing only its SHA-256 hash. */
export async function createPersonalAccessToken(
  db: DatabaseHandle,
  userId: string,
  input: { name: string; expiresInDays?: number },
  now: Date,
): Promise<{ item: PatItem; token: string }> {
  return insertPersonalAccessToken(db.db, userId, input, now)
}

/** Lists all Personal Access Tokens belonging to a user (newest first). */
export async function listPersonalAccessTokens(
  db: DatabaseHandle,
  userId: string,
): Promise<PatItem[]> {
  const rows = await db.db
    .select()
    .from(personalAccessTokens)
    .where(eq(personalAccessTokens.userId, userId))
    .orderBy(desc(personalAccessTokens.createdAt))

  return rows.map(toPatItem)
}

/** Revokes an active Personal Access Token owned by `userId`. Returns null if not found. */
export async function revokePersonalAccessToken(
  db: DatabaseHandle,
  userId: string,
  tokenId: string,
  now: Date,
): Promise<PatItem | null> {
  const [updated] = await db.db
    .update(personalAccessTokens)
    .set({ revokedAt: now })
    .where(
      and(
        eq(personalAccessTokens.id, tokenId),
        eq(personalAccessTokens.userId, userId),
        isNull(personalAccessTokens.revokedAt),
      ),
    )
    .returning()

  return updated ? toPatItem(updated) : null
}

/**
 * Authenticates a raw Bearer PAT. Rejects malformed, unknown, revoked, or expired
 * tokens with `null` before updating `lastUsedAt`.
 */
export async function authenticatePersonalAccessToken(
  db: DatabaseHandle,
  rawToken: string,
  now: Date,
): Promise<AuthenticatedPatUser | null> {
  if (!rawToken.startsWith(PAT_PREFIX)) {
    return null
  }

  const tokenHash = hashPersonalAccessToken(rawToken)
  const rows = await db.db
    .select({
      tokenId: personalAccessTokens.id,
      expiresAt: personalAccessTokens.expiresAt,
      revokedAt: personalAccessTokens.revokedAt,
      userId: users.id,
      role: users.role,
    })
    .from(personalAccessTokens)
    .innerJoin(users, eq(personalAccessTokens.userId, users.id))
    .where(eq(personalAccessTokens.tokenHash, tokenHash))
    .limit(1)

  const record = rows[0]
  if (!record) return null
  if (record.revokedAt !== null) return null
  if (record.expiresAt !== null && record.expiresAt.getTime() <= now.getTime()) return null

  await db.db
    .update(personalAccessTokens)
    .set({ lastUsedAt: now })
    .where(eq(personalAccessTokens.id, record.tokenId))

  return {
    userId: record.userId,
    role: record.role,
  }
}
