/**
 * Subscription history of one user (issue #505). Each row of `subscriptions` is
 * one period: a new purchase after expiry inserts a row, and cancel/reactivate
 * only change the status, so `createdAt` is where the period starts.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  type MembershipHistoryResponse,
  membershipHistoryResponseSchema,
} from '@marketplace/shared'
import { desc, eq } from 'drizzle-orm'

const { subscriptions } = schema

export const MEMBERSHIP_HISTORY_LIMIT = 100

export async function listMembershipHistory(
  db: DatabaseHandle,
  userId: string,
  now: Date,
): Promise<MembershipHistoryResponse> {
  // Only the columns the response needs, so `providerRef` never leaves the database.
  const rows = await db.db
    .select({
      plan: subscriptions.plan,
      interval: subscriptions.billingInterval,
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      createdAt: subscriptions.createdAt,
    })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .orderBy(desc(subscriptions.createdAt))
    .limit(MEMBERSHIP_HISTORY_LIMIT)

  return membershipHistoryResponseSchema.parse({
    items: rows.map((row) => ({
      ...row,
      // A past period stays `active` in the table until the next checkout touches it.
      status: row.currentPeriodEnd.getTime() <= now.getTime() ? 'expired' : row.status,
      currentPeriodStart: row.createdAt.toISOString(),
      currentPeriodEnd: row.currentPeriodEnd.toISOString(),
      createdAt: row.createdAt.toISOString(),
    })),
  })
}
