/**
 * contracts/admin.ts — shared admin API contracts (#384).
 *
 * Additive DTOs & query schemas for `/admin/components/:slug`, `/admin/stats`,
 * and `/admin/users`. Keeps internal DB fields (password hashes, tokens,
 * providerRef) out of public/admin responses.
 */

import { z } from 'zod'
import { userRoleSchema } from './auth'
import { componentSchema } from './catalog'
import { pageNumberSchema, pageSizeNumberSchema } from './common'

export const adminComponentDetailResponseSchema = z.object({
  item: componentSchema,
})

export const adminStatsResponseSchema = z.object({
  components: z.object({
    total: z.number().int().min(0),
    published: z.number().int().min(0),
    draft: z.number().int().min(0),
    byCategory: z.object({
      animation: z.number().int().min(0),
      'react-component': z.number().int().min(0),
      tool: z.number().int().min(0),
    }),
    byTier: z.object({
      free: z.number().int().min(0),
      pro: z.number().int().min(0),
    }),
  }),
  users: z.object({
    total: z.number().int().min(0),
    proMembers: z.number().int().min(0),
  }),
})

export const adminUsersListRequestSchema = z.object({
  q: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
  plan: z.enum(['free', 'pro']).optional(),
  page: pageNumberSchema.default(1),
  pageSize: pageSizeNumberSchema.default(12),
})

export const adminUserListItemSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
  emailVerified: z.boolean(),
  plan: z.enum(['free', 'pro']),
  createdAt: z.iso.datetime(),
})

export const adminUsersListResponseSchema = z.object({
  items: z.array(adminUserListItemSchema),
  page: pageNumberSchema,
  pageSize: pageSizeNumberSchema,
  total: z.number().int().min(0),
})

export const componentInstallSourceSchema = z.enum(['registry', 'shadcn'])
export const adminInstallStatsRangeSchema = z.enum(['today', 'yesterday', '7d', '30d'])

export const adminInstallStatsQuerySchema = z.object({
  range: adminInstallStatsRangeSchema.default('7d'),
})

export const adminInstallStatsSeriesPointSchema = z.object({
  bucket: z.iso.datetime(),
  count: z.number().int().min(0),
})

export const adminInstallStatsByComponentSchema = z.object({
  slug: z.string(),
  name: z.string(),
  installs: z.number().int().min(0),
})

/** Distinct installers per UTC month. A guest counts by network, so it is an estimate. */
export const adminInstallersSchema = z.object({
  thisMonth: z.number().int().min(0),
  /** `null` when nothing was recorded that month. */
  lastMonth: z.number().int().min(0).nullable(),
})

export const adminInstallStatsResponseSchema = z.object({
  range: adminInstallStatsRangeSchema,
  granularity: z.enum(['hour', 'day']),
  timezone: z.literal('UTC'),
  total: z.number().int().min(0),
  bySource: z.object({
    registry: z.number().int().min(0),
    shadcn: z.number().int().min(0),
  }),
  series: z.array(adminInstallStatsSeriesPointSchema),
  byComponent: z.array(adminInstallStatsByComponentSchema),
  /** Optional: the admin app deploys apart from the API, so it may meet an older one. */
  installers: adminInstallersSchema.optional(),
})

export type AdminComponentDetailResponse = z.infer<typeof adminComponentDetailResponseSchema>
export type AdminStatsResponse = z.infer<typeof adminStatsResponseSchema>
export type ComponentInstallSource = z.infer<typeof componentInstallSourceSchema>
export type AdminInstallStatsRange = z.infer<typeof adminInstallStatsRangeSchema>
export type AdminInstallStatsQuery = z.output<typeof adminInstallStatsQuerySchema>
export type AdminInstallStatsSeriesPoint = z.infer<typeof adminInstallStatsSeriesPointSchema>
export type AdminInstallStatsByComponent = z.infer<typeof adminInstallStatsByComponentSchema>
export type AdminInstallers = z.infer<typeof adminInstallersSchema>
export type AdminInstallStatsResponse = z.infer<typeof adminInstallStatsResponseSchema>
export type AdminUsersListRequest = z.input<typeof adminUsersListRequestSchema>
export type AdminUsersListQuery = z.output<typeof adminUsersListRequestSchema>
export type AdminUserListItem = z.infer<typeof adminUserListItemSchema>
export type AdminUsersListResponse = z.infer<typeof adminUsersListResponseSchema>
