/**
 * Membership domain service (issue #203). Business rules live here; route
 * handlers in `index.ts` stay thin.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type { MembershipBillingInterval } from '@marketplace/shared'
import { and, eq, inArray, sql } from 'drizzle-orm'

import {
  getCachedMembership,
  invalidateMembershipCache,
  type MembershipSnapshot,
  setCachedMembership,
} from './cache'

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
): Promise<boolean> {
  const snapshot = await getMembership(db, userId, now)
  return snapshot.plan === 'pro'
}

export async function getMembership(
  db: DatabaseHandle,
  userId: string,
  now: Date,
): Promise<MembershipSnapshot> {
  const cached = getCachedMembership(db, userId, now)
  if (cached) return cached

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
}

export async function checkoutMock(
  db: DatabaseHandle,
  userId: string,
  interval: MembershipBillingInterval,
  now: Date,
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
      return { status: 'active' as const, currentPeriodEnd: row.currentPeriodEnd.toISOString() }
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
    return { status: 'active' as const, currentPeriodEnd: end.toISOString() }
  })
  invalidateMembershipCache(db, userId)
  return result
}

export async function cancelMembership(
  db: DatabaseHandle,
  userId: string,
  now: Date,
): Promise<{ status: 'canceled'; currentPeriodEnd: string } | null> {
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
  if (row.status === 'active') {
    await db.db
      .update(subscriptions)
      .set({ status: 'canceled', updatedAt: now })
      .where(eq(subscriptions.id, row.id))
  }
  invalidateMembershipCache(db, userId)
  return { status: 'canceled', currentPeriodEnd: row.currentPeriodEnd.toISOString() }
}
