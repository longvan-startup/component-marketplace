/**
 * apps/api/src/admin/queries.ts — Drizzle queries for `/admin/stats` & `/admin/users` (#384).
 *
 * All routes calling these queries are gated by `requireAuth` + `requireRole('admin')`.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type {
  AdminStatsResponse,
  AdminUserListItem,
  AdminUsersListQuery,
} from '@marketplace/shared'
import {
  and,
  asc,
  count,
  countDistinct,
  desc,
  eq,
  exists,
  gt,
  ilike,
  inArray,
  not,
  or,
  type SQL,
  sql,
} from 'drizzle-orm'

const { components, users, subscriptions } = schema

function activeProCondition(now: Date): SQL {
  return and(
    eq(subscriptions.userId, users.id),
    inArray(subscriptions.status, ['active', 'canceled']),
    gt(subscriptions.currentPeriodEnd, now),
  ) as SQL
}

/** Aggregates component counts, user total, and active Pro member count for `/admin/stats`. */
export async function getAdminStats(db: DatabaseHandle, now: Date): Promise<AdminStatsResponse> {
  const [componentRows, userCountRows, proCountRows] = await Promise.all([
    db.db
      .select({
        isPublished: components.isPublished,
        category: components.category,
        accessTier: components.accessTier,
        total: count(),
      })
      .from(components)
      .groupBy(components.isPublished, components.category, components.accessTier),
    db.db.select({ value: count() }).from(users),
    db.db
      .select({ value: countDistinct(subscriptions.userId) })
      .from(subscriptions)
      .where(
        and(
          inArray(subscriptions.status, ['active', 'canceled']),
          gt(subscriptions.currentPeriodEnd, now),
        ),
      ),
  ])

  let total = 0
  let published = 0
  let draft = 0
  const byCategory = { animation: 0, 'react-component': 0, tool: 0 }
  const byTier = { free: 0, pro: 0 }

  for (const row of componentRows) {
    const n = Number(row.total)
    total += n
    if (row.isPublished) published += n
    else draft += n
    byCategory[row.category] += n
    byTier[row.accessTier] += n
  }

  return {
    components: { total, published, draft, byCategory, byTier },
    users: {
      total: Number(userCountRows[0]?.value ?? 0),
      proMembers: Number(proCountRows[0]?.value ?? 0),
    },
  }
}

/** Lists users with pagination and filtering by email/name, role, and active Pro plan. */
export async function listAdminUsers(
  db: DatabaseHandle,
  request: AdminUsersListQuery,
  now: Date,
): Promise<{ rows: AdminUserListItem[]; total: number }> {
  const activeSub = db.db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(activeProCondition(now))
  const filters: SQL[] = []

  if (request.q !== undefined && request.q.length > 0) {
    const like = `%${request.q}%`
    const qMatch = or(ilike(users.email, like), ilike(users.name, like))
    if (qMatch) filters.push(qMatch)
  }
  if (request.role !== undefined) {
    filters.push(eq(users.role, request.role))
  }
  if (request.plan === 'pro') {
    filters.push(exists(activeSub))
  } else if (request.plan === 'free') {
    filters.push(not(exists(activeSub)))
  }

  const where = filters.length > 0 ? and(...filters) : undefined

  const rows = await db.db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      emailVerified: users.emailVerified,
      createdAt: users.createdAt,
      isPro: sql<boolean>`exists (${activeSub})`,
    })
    .from(users)
    .where(where)
    .orderBy(desc(users.createdAt), asc(users.email))
    .limit(request.pageSize)
    .offset((request.page - 1) * request.pageSize)

  const countRows = await db.db.select({ value: count() }).from(users).where(where)

  return {
    rows: rows.map((row) => ({
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      emailVerified: row.emailVerified,
      plan: row.isPro ? 'pro' : 'free',
      createdAt: row.createdAt.toISOString(),
    })),
    total: Number(countRows[0]?.value ?? 0),
  }
}
