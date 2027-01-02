/**
 * contracts/admin-access.ts — changing roles, giving Pro and reading the log of
 * both (issue #559). The permission each one needs is in `permissions.ts`.
 */

import { z } from 'zod'
import { userRoleSchema } from './auth'
import { pageNumberSchema, pageSizeNumberSchema } from './common'
import { membershipBillingIntervalSchema } from './membership'

const reasonSchema = z.string().trim().min(3).max(500)

export const changeUserRoleRequestSchema = z.object({
  role: userRoleSchema,
  reason: reasonSchema,
})

export const grantProRequestSchema = z.object({
  interval: membershipBillingIntervalSchema,
  reason: reasonSchema,
})

export const revokeProRequestSchema = z.object({ reason: reasonSchema })

export const userRoleResponseSchema = z.object({ id: z.uuid(), role: userRoleSchema })

export const grantProResponseSchema = z.object({
  id: z.uuid(),
  currentPeriodEnd: z.iso.datetime(),
})

export const adminAuditActionSchema = z.enum(['role_changed', 'pro_granted', 'pro_revoked'])

const auditPersonSchema = z.object({ id: z.uuid(), name: z.string(), email: z.string() })

export const adminAuditEntrySchema = z.object({
  id: z.uuid(),
  action: adminAuditActionSchema,
  /** null when the account is gone, and for a change made outside the API. */
  actor: auditPersonSchema.nullable(),
  target: auditPersonSchema.nullable(),
  from: z.string().nullable(),
  to: z.string().nullable(),
  reason: z.string(),
  createdAt: z.iso.datetime(),
})

export const adminAuditLogQuerySchema = z.object({
  /** Only the changes made to this account. */
  userId: z.uuid().optional(),
  page: pageNumberSchema.default(1),
  pageSize: pageSizeNumberSchema.default(20),
})

export const adminAuditLogResponseSchema = z.object({
  items: z.array(adminAuditEntrySchema),
  page: pageNumberSchema,
  pageSize: pageSizeNumberSchema,
  total: z.number().int().min(0),
})

export type ChangeUserRoleRequest = z.infer<typeof changeUserRoleRequestSchema>
export type GrantProRequest = z.infer<typeof grantProRequestSchema>
export type RevokeProRequest = z.infer<typeof revokeProRequestSchema>
export type AdminAuditEntryDto = z.infer<typeof adminAuditEntrySchema>
export type AdminAuditLogQuery = z.infer<typeof adminAuditLogQuerySchema>
