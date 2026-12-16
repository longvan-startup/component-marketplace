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

export type AdminComponentDetailResponse = z.infer<typeof adminComponentDetailResponseSchema>
export type AdminStatsResponse = z.infer<typeof adminStatsResponseSchema>
export type AdminUsersListRequest = z.input<typeof adminUsersListRequestSchema>
export type AdminUsersListQuery = z.output<typeof adminUsersListRequestSchema>
export type AdminUserListItem = z.infer<typeof adminUserListItemSchema>
export type AdminUsersListResponse = z.infer<typeof adminUsersListResponseSchema>
