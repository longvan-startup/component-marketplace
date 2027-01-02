/**
 * Role and Pro changes made by a super admin (issue #559). Each change and its
 * log row are written in one transaction.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  type ChangeUserRoleRequest,
  type GrantProRequest,
  rolesWith,
  type UserRole,
} from '@marketplace/shared'
import { and, asc, eq, inArray, lte } from 'drizzle-orm'

import { MOCK_CHECKOUT_INTERVAL_DAYS } from '../membership/service'

const { users, subscriptions, adminAuditLog } = schema

type Transaction = Parameters<Parameters<DatabaseHandle['db']['transaction']>[0]>[0]

export type AccessError =
  'ACTOR_FORBIDDEN' | 'OWN_ROLE' | 'USER_NOT_FOUND' | 'ALREADY_PRO' | 'NO_GRANT'

export type AccessResult<T> = { ok: true; value: T } | { ok: false; error: AccessError }

const fail = (error: AccessError) => ({ ok: false as const, error })

/** Locks the account so that two changes to it cannot overlap. */
async function lockUser(tx: Transaction, userId: string) {
  const [row] = await tx
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .for('update')
  return row
}

/**
 * Everyone who may change roles is locked, in the same order every time, and the
 * actor must still be one of them. Two super admins demoting each other at once
 * therefore run one after the other, and the second one is refused. The actor
 * cannot change their own role, so one super admin always remains.
 */
export function changeUserRole(
  db: DatabaseHandle,
  actorId: string,
  targetId: string,
  { role, reason }: ChangeUserRoleRequest,
  now: Date,
): Promise<AccessResult<UserRole>> {
  return db.db.transaction(async (tx) => {
    const managers = await tx
      .select({ id: users.id })
      .from(users)
      .where(inArray(users.role, rolesWith('users.setRole')))
      .orderBy(asc(users.id))
      .for('update')
    if (!managers.some((manager) => manager.id === actorId)) return fail('ACTOR_FORBIDDEN')
    if (actorId === targetId) return fail('OWN_ROLE')

    const target = await lockUser(tx, targetId)
    if (!target) return fail('USER_NOT_FOUND')
    if (target.role !== role) {
      await tx.update(users).set({ role }).where(eq(users.id, targetId))
      await tx.insert(adminAuditLog).values({
        actorId,
        targetUserId: targetId,
        action: 'role_changed',
        fromValue: target.role,
        toValue: role,
        reason,
        createdAt: now,
      })
    }
    return { ok: true, value: role }
  })
}

/** Gives Pro for one month or one year. A plan that is still running is left alone. */
export function grantPro(
  db: DatabaseHandle,
  actorId: string,
  targetId: string,
  { interval, reason }: GrantProRequest,
  now: Date,
): Promise<AccessResult<Date>> {
  return db.db.transaction(async (tx) => {
    if (!(await lockUser(tx, targetId))) return fail('USER_NOT_FOUND')
    const running = inArray(subscriptions.status, ['active', 'canceled'])
    await tx
      .update(subscriptions)
      .set({ status: 'expired', updatedAt: now })
      .where(
        and(eq(subscriptions.userId, targetId), running, lte(subscriptions.currentPeriodEnd, now)),
      )
    const [current] = await tx
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(and(eq(subscriptions.userId, targetId), running))
    if (current) return fail('ALREADY_PRO')

    const days = MOCK_CHECKOUT_INTERVAL_DAYS[interval]
    const end = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
    await tx.insert(subscriptions).values({
      userId: targetId,
      billingInterval: interval,
      currentPeriodEnd: end,
      provider: 'manual',
      createdAt: now,
      updatedAt: now,
    })
    await tx.insert(adminAuditLog).values({
      actorId,
      targetUserId: targetId,
      action: 'pro_granted',
      toValue: end.toISOString(),
      reason,
      createdAt: now,
    })
    return { ok: true, value: end }
  })
}

/** Ends a plan that was given by hand. A plan the user bought is never touched. */
export function revokePro(
  db: DatabaseHandle,
  actorId: string,
  targetId: string,
  reason: string,
  now: Date,
): Promise<AccessResult<null>> {
  return db.db.transaction(async (tx) => {
    if (!(await lockUser(tx, targetId))) return fail('USER_NOT_FOUND')
    const [grant] = await tx
      .select({ id: subscriptions.id, end: subscriptions.currentPeriodEnd })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, targetId),
          eq(subscriptions.provider, 'manual'),
          inArray(subscriptions.status, ['active', 'canceled']),
        ),
      )
      .for('update')
    if (!grant || grant.end <= now) return fail('NO_GRANT')

    await tx
      .update(subscriptions)
      .set({ status: 'expired', currentPeriodEnd: now, updatedAt: now })
      .where(eq(subscriptions.id, grant.id))
    await tx.insert(adminAuditLog).values({
      actorId,
      targetUserId: targetId,
      action: 'pro_revoked',
      fromValue: grant.end.toISOString(),
      reason,
      createdAt: now,
    })
    return { ok: true, value: null }
  })
}
