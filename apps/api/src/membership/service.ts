/**
 * Membership domain service (issue #203). Business rules live here; route
 * handlers in `index.ts` stay thin.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type { MembershipBillingInterval } from '@marketplace/shared'
import { and, eq, inArray, sql } from 'drizzle-orm'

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
  const rows = await db.db
    .select({ status: subscriptions.status, currentPeriodEnd: subscriptions.currentPeriodEnd })
    .from(subscriptions)
    .where(
      and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ['active', 'canceled'])),
    )
  return rows.some((r) => isProActive(r, now))
}

export async function getMembership(
  db: DatabaseHandle,
  userId: string,
  now: Date,
): Promise<{
  plan: 'free' | 'pro'
  status?: string
  currentPeriodEnd?: string
  provider?: string
}> {
  const rows = await db.db
    .select()
    .from(subscriptions)
    .where(
      and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ['active', 'canceled'])),
    )
    .orderBy(sql`${subscriptions.currentPeriodEnd} DESC`)
    .limit(1)
  const row = rows[0]
  if (!row || !isProActive(row, now)) {
    // Mark expired rows as expired lazily? Keep history; status stays but rights lost.
    return { plan: 'free' }
  }
  return {
    plan: 'pro',
    status: row.status,
    currentPeriodEnd: row.currentPeriodEnd.toISOString(),
    provider: row.provider,
  }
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
  return db.db.transaction(async (tx) => {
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
      return { status: 'active', currentPeriodEnd: row.currentPeriodEnd.toISOString() }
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
    return { status: 'active', currentPeriodEnd: end.toISOString() }
  })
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
  return { status: 'canceled', currentPeriodEnd: row.currentPeriodEnd.toISOString() }
}
