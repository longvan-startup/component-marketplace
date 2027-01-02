/** Who changed whose role or plan (issue #559). Rows are only ever added. */

import { index, pgEnum, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { users } from './schema'

export const adminAuditAction = pgEnum('admin_audit_action', [
  'role_changed',
  'pro_granted',
  'pro_revoked',
])

export const adminAuditLog = pgTable(
  'admin_audit_log',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    /** null when the account is gone, and for a change made outside the API. */
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    targetUserId: uuid('target_user_id').references(() => users.id, { onDelete: 'set null' }),
    action: adminAuditAction('action').notNull(),
    fromValue: text('from_value'),
    toValue: text('to_value'),
    reason: varchar('reason', { length: 500 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('admin_audit_log_created_idx').on(table.createdAt.desc())],
)

export type AdminAuditEntry = typeof adminAuditLog.$inferSelect
export type NewAdminAuditEntry = typeof adminAuditLog.$inferInsert
