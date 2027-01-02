/** Reads the log of role and plan changes, newest first (issue #559). */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type { AdminAuditEntryDto, AdminAuditLogQuery } from '@marketplace/shared'
import { count, desc, eq } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'

const { users, adminAuditLog } = schema

export async function listAuditLog(
  db: DatabaseHandle,
  { userId, page, pageSize }: AdminAuditLogQuery,
): Promise<{ items: AdminAuditEntryDto[]; total: number }> {
  const actor = alias(users, 'audit_actor')
  const target = alias(users, 'audit_target')
  const where = userId ? eq(adminAuditLog.targetUserId, userId) : undefined

  const rows = await db.db
    .select({
      entry: adminAuditLog,
      actor: { id: actor.id, name: actor.name, email: actor.email },
      target: { id: target.id, name: target.name, email: target.email },
    })
    .from(adminAuditLog)
    .leftJoin(actor, eq(adminAuditLog.actorId, actor.id))
    .leftJoin(target, eq(adminAuditLog.targetUserId, target.id))
    .where(where)
    .orderBy(desc(adminAuditLog.createdAt), desc(adminAuditLog.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize)
  const [total] = await db.db.select({ value: count() }).from(adminAuditLog).where(where)

  return {
    items: rows.map(({ entry, actor, target }) => ({
      id: entry.id,
      action: entry.action,
      actor,
      target,
      from: entry.fromValue,
      to: entry.toValue,
      reason: entry.reason,
      createdAt: entry.createdAt.toISOString(),
    })),
    total: Number(total?.value ?? 0),
  }
}
