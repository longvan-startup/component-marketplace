import { createHash, randomBytes } from 'node:crypto'
import { type DatabaseHandle, schema } from '@marketplace/db'
import { and, eq, gt, lt } from 'drizzle-orm'
import { z } from 'zod'
import { insertPersonalAccessToken } from './pat'

const { deviceAuthorizationCodes } = schema

export const DEVICE_CODE_RANDOM_BYTES = 32
export const USER_CODE_ALPHABET = 'BCDFGHJKLMNPQRSTVWXYZ23456789'
export const USER_CODE_LENGTH = 8
export const DEVICE_CODE_TTL_SECONDS = 600
export const DEFAULT_POLL_INTERVAL_SECONDS = 5
export const SLOW_DOWN_INCREMENT_SECONDS = 5
export const MAX_POLL_INTERVAL_SECONDS = 60
export const DEVICE_PAT_EXPIRES_IN_DAYS = 90
export const EXPIRED_CLEANUP_GRACE_MS = 24 * 60 * 60 * 1000
export const DEVICE_GRANT_TYPE = 'urn:ietf:params:oauth:grant-type:device_code'

const DEFAULT_CLIENT_NAME = 'luva-cli'
const MAX_PAT_NAME_LENGTH = 100
const MAX_USER_CODE_INSERT_RETRIES = 3
const HEX_64_REGEX = /^[0-9a-f]{64}$/
const NORMALIZED_USER_CODE_REGEX = /^[BCDFGHJKLMNPQRSTVWXYZ23456789]{8}$/
const SECONDS_PER_DAY = 24 * 60 * 60

export const deviceCodeRequestSchema = z.object({
  client_name: z.string().trim().min(1).max(80).optional(),
})

export const deviceVerifyLookupQuerySchema = z.object({
  user_code: z.string().trim().min(1).max(32),
})

export const deviceVerifyDecisionRequestSchema = z.object({
  user_code: z.string().trim().min(1).max(32),
  decision: z.enum(['approve', 'deny']),
})

export const deviceTokenRequestSchema = z
  .object({
    device_code: z.string().trim().min(1).max(256),
    grant_type: z.string().trim().optional(),
  })
  .refine(
    (data) => data.grant_type === undefined || data.grant_type === DEVICE_GRANT_TYPE,
    'Unsupported grant_type',
  )

export type DeviceCodeResponse = {
  device_code: string
  user_code: string
  verification_uri: string
  verification_uri_complete: string
  expires_in: number
  interval: number
}

export type DeviceVerifyLookupResponse = {
  client_name: string
  created_at: string
  expires_at: string
}

export type DeviceVerifyDecisionResponse = {
  status: 'approved' | 'denied'
  client_name: string
}

export type DeviceTokenExchangeResult =
  | {
      ok: true
      access_token: string
      token_type: 'Bearer'
      expires_in: number
    }
  | {
      ok: false
      error: 'authorization_pending' | 'slow_down' | 'expired_token' | 'access_denied'
      code: 'AUTHORIZATION_PENDING' | 'SLOW_DOWN' | 'EXPIRED_TOKEN' | 'ACCESS_DENIED'
      message: string
      interval?: number
    }

/** Hashes a raw `device_code` with SHA-256 (lowercase hex). */
export function hashDeviceCode(rawDeviceCode: string): string {
  return createHash('sha256').update(rawDeviceCode).digest('hex')
}

/** Generates a cryptographically strong 256-bit `device_code` (64 hex chars). */
export function generateDeviceCode(): string {
  return randomBytes(DEVICE_CODE_RANDOM_BYTES).toString('hex')
}

/** Generates an unambiguous 8-character `user_code` via unbiased rejection sampling. */
export function generateUserCode(): string {
  const alphabetLength = USER_CODE_ALPHABET.length
  const maxValidByte = 256 - (256 % alphabetLength)
  let code = ''

  while (code.length < USER_CODE_LENGTH) {
    const bytes = randomBytes(16)
    for (const byte of bytes) {
      if (byte >= maxValidByte) continue
      const char = USER_CODE_ALPHABET[byte % alphabetLength]
      if (char !== undefined) {
        code += char
      }
      if (code.length === USER_CODE_LENGTH) break
    }
  }

  return code
}

/** Formats a normalized 8-char `user_code` as `XXXX-XXXX`. */
export function formatUserCode(normalized: string): string {
  return `${normalized.slice(0, 4)}-${normalized.slice(4)}`
}

/** Normalizes user input (uppercase, strips spaces/hyphens) and validates the alphabet. */
export function normalizeUserCode(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '')
  return NORMALIZED_USER_CODE_REGEX.test(cleaned) ? cleaned : null
}

/** Builds a descriptive PAT name for device-flow tokens capped to the DB column limit. */
export function buildDevicePatName(clientName: string): string {
  const cleaned = clientName.trim() || DEFAULT_CLIENT_NAME
  const name = `CLI – ${cleaned}`
  return name.length <= MAX_PAT_NAME_LENGTH ? name : name.slice(0, MAX_PAT_NAME_LENGTH)
}

/** Builds `verification_uri` and `verification_uri_complete` from a base origin. */
export function buildVerificationUris(
  baseOrigin: string,
  formattedUserCode: string,
): { verificationUri: string; verificationUriComplete: string } {
  const origin = new URL(baseOrigin).origin
  const verificationUri = `${origin}/device`
  const verificationUriComplete = `${verificationUri}?user_code=${encodeURIComponent(formattedUserCode)}`
  return { verificationUri, verificationUriComplete }
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const record = error as { code?: unknown; cause?: unknown }
  if (record.code === '23505') return true
  if (record.cause && typeof record.cause === 'object') {
    return (record.cause as { code?: unknown }).code === '23505'
  }
  return false
}

/**
 * Creates a pending device authorization record. Stores only the SHA-256 hash
 * of `device_code` and performs lazy cleanup of records expired > 24h ago.
 */
export async function createDeviceAuthorization(
  db: DatabaseHandle,
  input: { clientName?: string; verificationBaseUrl: string },
  now: Date,
): Promise<DeviceCodeResponse> {
  const cleanupCutoff = new Date(now.getTime() - EXPIRED_CLEANUP_GRACE_MS)
  await db.db
    .delete(deviceAuthorizationCodes)
    .where(lt(deviceAuthorizationCodes.expiresAt, cleanupCutoff))

  const rawDeviceCode = generateDeviceCode()
  const deviceCodeHash = hashDeviceCode(rawDeviceCode)
  const clientName = input.clientName?.trim() || DEFAULT_CLIENT_NAME
  const expiresAt = new Date(now.getTime() + DEVICE_CODE_TTL_SECONDS * 1000)

  let insertedUserCode: string | null = null
  for (let attempt = 0; attempt < MAX_USER_CODE_INSERT_RETRIES; attempt += 1) {
    const candidateUserCode = generateUserCode()
    try {
      await db.db.insert(deviceAuthorizationCodes).values({
        deviceCodeHash,
        userCode: candidateUserCode,
        status: 'pending',
        clientName,
        intervalSeconds: DEFAULT_POLL_INTERVAL_SECONDS,
        expiresAt,
        createdAt: now,
      })
      insertedUserCode = candidateUserCode
      break
    } catch (error) {
      if (isUniqueViolation(error) && attempt < MAX_USER_CODE_INSERT_RETRIES - 1) {
        continue
      }
      throw error
    }
  }

  if (!insertedUserCode) {
    throw new Error('Failed to allocate unique user_code')
  }

  const formattedUserCode = formatUserCode(insertedUserCode)
  const { verificationUri, verificationUriComplete } = buildVerificationUris(
    input.verificationBaseUrl,
    formattedUserCode,
  )

  return {
    device_code: rawDeviceCode,
    user_code: formattedUserCode,
    verification_uri: verificationUri,
    verification_uri_complete: verificationUriComplete,
    expires_in: DEVICE_CODE_TTL_SECONDS,
    interval: DEFAULT_POLL_INTERVAL_SECONDS,
  }
}

/** Looks up metadata for a pending, unexpired `user_code` so the browser can show consent details. */
export async function lookupPendingDeviceAuthorization(
  db: DatabaseHandle,
  rawUserCode: string,
  now: Date,
): Promise<DeviceVerifyLookupResponse | null> {
  const normalized = normalizeUserCode(rawUserCode)
  if (!normalized) return null

  const [row] = await db.db
    .select({
      clientName: deviceAuthorizationCodes.clientName,
      createdAt: deviceAuthorizationCodes.createdAt,
      expiresAt: deviceAuthorizationCodes.expiresAt,
      status: deviceAuthorizationCodes.status,
    })
    .from(deviceAuthorizationCodes)
    .where(eq(deviceAuthorizationCodes.userCode, normalized))
    .limit(1)

  if (row?.status !== 'pending' || row.expiresAt.getTime() <= now.getTime()) {
    return null
  }

  return {
    client_name: row.clientName,
    created_at: row.createdAt.toISOString(),
    expires_at: row.expiresAt.toISOString(),
  }
}

/** Atomically approves or denies a pending, unexpired `user_code` for the signed-in user. */
export async function decideDeviceAuthorization(
  db: DatabaseHandle,
  userId: string,
  rawUserCode: string,
  decision: 'approve' | 'deny',
  now: Date,
): Promise<DeviceVerifyDecisionResponse | null> {
  const normalized = normalizeUserCode(rawUserCode)
  if (!normalized) return null

  const nextStatus = decision === 'approve' ? 'approved' : 'denied'
  const [updated] = await db.db
    .update(deviceAuthorizationCodes)
    .set({
      status: nextStatus,
      userId,
      approvedAt: decision === 'approve' ? now : null,
    })
    .where(
      and(
        eq(deviceAuthorizationCodes.userCode, normalized),
        eq(deviceAuthorizationCodes.status, 'pending'),
        gt(deviceAuthorizationCodes.expiresAt, now),
      ),
    )
    .returning({
      status: deviceAuthorizationCodes.status,
      clientName: deviceAuthorizationCodes.clientName,
    })

  if (!updated || (updated.status !== 'approved' && updated.status !== 'denied')) {
    return null
  }

  return {
    status: updated.status,
    client_name: updated.clientName,
  }
}

/**
 * Polls or exchanges a `device_code` for a Personal Access Token (#318).
 * Persists `slow_down` interval increases and runs `approved -> consumed` plus
 * PAT creation inside one transaction so a token is never lost on insert failure.
 */
export async function exchangeDeviceCodeForToken(
  db: DatabaseHandle,
  rawDeviceCode: string,
  now: Date,
): Promise<DeviceTokenExchangeResult> {
  if (!HEX_64_REGEX.test(rawDeviceCode)) {
    return {
      ok: false,
      error: 'expired_token',
      code: 'EXPIRED_TOKEN',
      message: 'Device code has expired or is invalid',
    }
  }

  const deviceCodeHash = hashDeviceCode(rawDeviceCode)
  const [row] = await db.db
    .select({
      id: deviceAuthorizationCodes.id,
      status: deviceAuthorizationCodes.status,
      intervalSeconds: deviceAuthorizationCodes.intervalSeconds,
      lastPolledAt: deviceAuthorizationCodes.lastPolledAt,
      expiresAt: deviceAuthorizationCodes.expiresAt,
    })
    .from(deviceAuthorizationCodes)
    .where(eq(deviceAuthorizationCodes.deviceCodeHash, deviceCodeHash))
    .limit(1)

  if (!row || row.expiresAt.getTime() <= now.getTime() || row.status === 'consumed') {
    return {
      ok: false,
      error: 'expired_token',
      code: 'EXPIRED_TOKEN',
      message: 'Device code has expired or is invalid',
    }
  }

  if (row.status === 'denied') {
    return {
      ok: false,
      error: 'access_denied',
      code: 'ACCESS_DENIED',
      message: 'Authorization request was denied',
    }
  }

  if (row.status === 'pending') {
    const polledTooSoon =
      row.lastPolledAt !== null &&
      now.getTime() - row.lastPolledAt.getTime() < row.intervalSeconds * 1000

    if (polledTooSoon) {
      const nextInterval = Math.min(
        row.intervalSeconds + SLOW_DOWN_INCREMENT_SECONDS,
        MAX_POLL_INTERVAL_SECONDS,
      )
      await db.db
        .update(deviceAuthorizationCodes)
        .set({
          intervalSeconds: nextInterval,
          lastPolledAt: now,
        })
        .where(
          and(
            eq(deviceAuthorizationCodes.id, row.id),
            eq(deviceAuthorizationCodes.status, 'pending'),
          ),
        )

      return {
        ok: false,
        error: 'slow_down',
        code: 'SLOW_DOWN',
        message: 'Polling too frequently',
        interval: nextInterval,
      }
    }

    await db.db
      .update(deviceAuthorizationCodes)
      .set({ lastPolledAt: now })
      .where(
        and(
          eq(deviceAuthorizationCodes.id, row.id),
          eq(deviceAuthorizationCodes.status, 'pending'),
        ),
      )

    return {
      ok: false,
      error: 'authorization_pending',
      code: 'AUTHORIZATION_PENDING',
      message: 'Authorization request is still pending',
    }
  }

  return db.db.transaction(async (tx) => {
    const [consumed] = await tx
      .update(deviceAuthorizationCodes)
      .set({
        status: 'consumed',
        consumedAt: now,
      })
      .where(
        and(
          eq(deviceAuthorizationCodes.id, row.id),
          eq(deviceAuthorizationCodes.status, 'approved'),
          gt(deviceAuthorizationCodes.expiresAt, now),
        ),
      )
      .returning({
        userId: deviceAuthorizationCodes.userId,
        clientName: deviceAuthorizationCodes.clientName,
      })

    if (!consumed?.userId) {
      return {
        ok: false,
        error: 'expired_token',
        code: 'EXPIRED_TOKEN',
        message: 'Device code has expired or was already used',
      }
    }

    const created = await insertPersonalAccessToken(
      tx,
      consumed.userId,
      {
        name: buildDevicePatName(consumed.clientName),
        expiresInDays: DEVICE_PAT_EXPIRES_IN_DAYS,
      },
      now,
    )

    return {
      ok: true,
      access_token: created.token,
      token_type: 'Bearer',
      expires_in: DEVICE_PAT_EXPIRES_IN_DAYS * SECONDS_PER_DAY,
    }
  })
}
