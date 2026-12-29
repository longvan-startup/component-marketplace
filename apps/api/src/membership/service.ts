/**
 * Membership domain service (issue #203). Business rules live here; route
 * handlers in `index.ts` stay thin.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type { MembershipBillingInterval } from '@marketplace/shared'
import { and, eq, inArray, sql } from 'drizzle-orm'

import type { RedisHandle } from '../infra/redis'
import {
  getCachedMembership,
  invalidateMembershipCache,
  MEMBERSHIP_CACHE_TTL_MS,
  type MembershipSnapshot,
  setCachedMembership,
} from './cache'

const REDIS_MEMBERSHIP_PREFIX = 'cmp:membership:'

function redisMembershipKey(userId: string): string {
  return `${REDIS_MEMBERSHIP_PREFIX}${userId}`
}

async function readMembershipFromRedis(
  redis: RedisHandle,
  userId: string,
  now: Date,
): Promise<MembershipSnapshot | null> {
  try {
    const raw = await redis.get(redisMembershipKey(userId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as MembershipSnapshot
    if (parsed.plan !== 'free' && parsed.plan !== 'pro') return null
    if (
      parsed.plan === 'pro' &&
      parsed.currentPeriodEnd !== undefined &&
      Date.parse(parsed.currentPeriodEnd) <= now.getTime()
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

async function writeMembershipToRedis(
  redis: RedisHandle,
  userId: string,
  snapshot: MembershipSnapshot,
): Promise<void> {
  const ttlMs = snapshot.plan === 'pro' ? MEMBERSHIP_CACHE_TTL_MS.pro : MEMBERSHIP_CACHE_TTL_MS.free
  try {
    await redis.set(redisMembershipKey(userId), JSON.stringify(snapshot), Math.ceil(ttlMs / 1000))
  } catch {
    // Best-effort cache write.
  }
}

async function deleteMembershipFromRedis(redis: RedisHandle, userId: string): Promise<void> {
  try {
    await redis.del(redisMembershipKey(userId))
  } catch {
    // Best-effort cache invalidation.
  }
}

const { subscriptions } = schema

export const MOCK_CHECKOUT_INTERVAL_DAYS: Record<MembershipBillingInterval, number> = {
  month: 30,
  year: 365,
}

/** Shared “now” per operation — callers pass one Date. */
export function isProActive(
  row: { status: string; currentPeriodEnd: Date } | null | undefined,
  now: Date,
): boolean {
  if (!row) return false
  if (row.status !== 'active' && row.status !== 'canceled') return false
  return row.currentPeriodEnd.getTime() > now.getTime()
}

export async function hasActiveProSubscription(
  db: DatabaseHandle,
  userId: string,
  now: Date,
  redis?: RedisHandle,
): Promise<boolean> {
  const snapshot = await getMembership(db, userId, now, redis)
  return snapshot.plan === 'pro'
}

export async function getMembership(
  db: DatabaseHandle,
  userId: string,
  now: Date,
  redis?: RedisHandle,
): Promise<MembershipSnapshot> {
  const cached = getCachedMembership(db, userId, now)
  if (cached) return cached

  if (redis) {
    const fromRedis = await readMembershipFromRedis(redis, userId, now)
    if (fromRedis) {
      setCachedMembership(db, userId, fromRedis, now)
      return fromRedis
    }
  }

  const rows = await db.db
    .select()
    .from(subscriptions)
    .where(
      and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ['active', 'canceled'])),
    )
    .orderBy(sql`${subscriptions.currentPeriodEnd} DESC`)
    .limit(1)
  const row = rows[0]
  const snapshot: MembershipSnapshot =
    !row || !isProActive(row, now)
      ? { plan: 'free' }
      : {
          plan: 'pro',
          status: row.status,
          currentPeriodEnd: row.currentPeriodEnd.toISOString(),
          provider: row.provider,
        }

  setCachedMembership(db, userId, snapshot, now)
  if (redis) {
    await writeMembershipToRedis(redis, userId, snapshot)
  }
  return snapshot
}

export function listPlans() {
  return [
    {
      id: 'pro' as const,
      name: 'Pro',
      intervals: ['month', 'year'] as MembershipBillingInterval[],
      features: ['Install all components', 'Latest releases', 'Priority support'],
    },
  ]
}

export interface CheckoutResult {
  status: 'active'
  currentPeriodEnd: string
  /** False when the plan was already active and nothing was written. */
  changed: boolean
}

export async function checkoutMock(
  db: DatabaseHandle,
  userId: string,
  interval: MembershipBillingInterval,
  now: Date,
  redis?: RedisHandle,
): Promise<CheckoutResult> {
  const result = await db.db.transaction(async (tx) => {
    // Lock existing rows for this user.
    const existing = await tx
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .for('update')

    // Expire any past-due rows.
    for (const row of existing) {
      if (row.currentPeriodEnd.getTime() <= now.getTime() && row.status !== 'expired') {
        await tx
          .update(subscriptions)
          .set({ status: 'expired', updatedAt: now })
          .where(eq(subscriptions.id, row.id))
      }
    }

    const activeRows = existing.filter(
      (r) =>
        (r.status === 'active' || r.status === 'canceled') &&
        r.currentPeriodEnd.getTime() > now.getTime(),
    )

    if (activeRows.length > 0) {
      const row = activeRows[0]
      if (!row) throw new Error('UNEXPECTED_NO_ACTIVE_ROW')
      if (row.billingInterval !== interval) {
        throw new Error('INTERVAL_CHANGE_NOT_ALLOWED')
      }
      if (row.status === 'canceled') {
        await tx
          .update(subscriptions)
          .set({ status: 'active', updatedAt: now })
          .where(eq(subscriptions.id, row.id))
      }
      // Same interval: reactivate if canceled, keep existing period end.
      return {
        status: 'active' as const,
        currentPeriodEnd: row.currentPeriodEnd.toISOString(),
        changed: row.status === 'canceled',
      }
    }

    // Canceled-but-active already handled above (activeRows includes canceled).
    // Create new subscription.
    const days = MOCK_CHECKOUT_INTERVAL_DAYS[interval] ?? 30
    const end = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
    const providerRef = crypto.randomUUID()
    await tx.insert(subscriptions).values({
      userId,
      plan: 'pro',
      billingInterval: interval,
      status: 'active',
      currentPeriodEnd: end,
      provider: 'mock',
      providerRef,
      createdAt: now,
      updatedAt: now,
    })
    return { status: 'active' as const, currentPeriodEnd: end.toISOString(), changed: true }
  })
  invalidateMembershipCache(db, userId)
  if (redis) await deleteMembershipFromRedis(redis, userId)
  return result
}

export async function cancelMembership(
  db: DatabaseHandle,
  userId: string,
  now: Date,
  redis?: RedisHandle,
): Promise<{ status: 'canceled'; currentPeriodEnd: string; changed: boolean } | null> {
  const rows = await db.db
    .select()
    .from(subscriptions)
    .where(
      and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ['active', 'canceled'])),
    )
    .orderBy(sql`${subscriptions.currentPeriodEnd} DESC`)
    .limit(1)
  const row = rows[0]
  if (!row || row.currentPeriodEnd.getTime() <= now.getTime()) {
    return null
  }
  let changed = false
  if (row.status === 'active') {
    // The status in the condition lets only one of two simultaneous cancels report a change.
    const updated = await db.db
      .update(subscriptions)
      .set({ status: 'canceled', updatedAt: now })
      .where(and(eq(subscriptions.id, row.id), eq(subscriptions.status, 'active')))
      .returning({ id: subscriptions.id })
    changed = updated.length > 0
  }
  invalidateMembershipCache(db, userId)
  if (redis) await deleteMembershipFromRedis(redis, userId)
  return { status: 'canceled', currentPeriodEnd: row.currentPeriodEnd.toISOString(), changed }
}
