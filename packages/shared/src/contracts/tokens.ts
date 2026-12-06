import { z } from 'zod'

/** Request payload for creating a Personal Access Token (issue #318). */
export const createPatRequestSchema = z.object({
  name: z.string().trim().min(1, 'name is required').max(100),
  expiresInDays: z.number().int().min(1).max(365).optional(),
})

/** Public metadata for one Personal Access Token (never exposes token hash). */
export const patItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  tokenPrefix: z.string(),
  expiresAt: z.string().datetime().nullable(),
  lastUsedAt: z.string().datetime().nullable(),
  revokedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
})

export const createPatResponseSchema = z.object({
  item: patItemSchema,
  token: z.string().min(1),
})

export const listPatsResponseSchema = z.object({
  items: z.array(patItemSchema),
})

export const revokePatResponseSchema = z.object({
  item: patItemSchema,
})

export type CreatePatRequest = z.infer<typeof createPatRequestSchema>
export type PatItem = z.infer<typeof patItemSchema>
export type CreatePatResponse = z.infer<typeof createPatResponseSchema>
export type ListPatsResponse = z.infer<typeof listPatsResponseSchema>
export type RevokePatResponse = z.infer<typeof revokePatResponseSchema>
