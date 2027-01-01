/**
 * contracts/chat.ts — public API contract for Live Chat REST (RFC-01, #430).
 *
 * `seq` is a PostgreSQL `BIGINT` serialized as a decimal string (`/^\d+$/`).
 * Clients MUST compare `seq` numerically using `BigInt(seq)` — NEVER compare
 * `seq` as a lexicographical string (e.g. `"10" < "9"`).
 */

import { z } from 'zod'
import { catalogSlugSchema } from './catalog'
import { publicAuthorSchema } from './community'
import {
  attachmentIdsSchema,
  communityAttachmentsSchema,
  requireWordsOrPicture,
} from './community-media'

export const CHAT_LIMITS = {
  maxMessageBodyLength: 2_000,
  defaultPageLimit: 50,
  maxPageLimit: 100,
} as const

/** Decimal string representation of a non-negative BIGINT sequence number. */
export const chatSeqSchema = z.string().regex(/^\d+$/, 'seq must be a non-negative decimal string')

export const chatChannelSlugSchema = z.enum(['general', 'frontend-help', 'showcase', 'feedback'])

export const chatChannelSchema = z.object({
  id: z.uuid(),
  slug: chatChannelSlugSchema,
  displayName: z.string().min(1).max(80),
  description: z.string().max(240),
  sortOrder: z.number().int().nonnegative(),
  isActive: z.boolean(),
  onlineCount: z.number().int().nonnegative(),
  unreadCount: z.number().int().nonnegative().optional(),
})

export const chatMessageSchema = z.object({
  id: z.uuid(),
  channelId: z.uuid(),
  /** Decimal BIGINT string. Always compare via `BigInt(seq)`, never as text. */
  seq: chatSeqSchema,
  author: publicAuthorSchema.nullable(),
  body: z.string().max(CHAT_LIMITS.maxMessageBodyLength),
  clientMessageId: z.string().min(1).max(64).nullable().optional(),
  linkedThreadId: z.uuid().nullable().optional(),
  linkedComponentSlug: catalogSlugSchema.nullable().optional(),
  createdAt: z.iso.datetime(),
  isDeleted: z.boolean(),
  attachments: communityAttachmentsSchema.optional(),
})

export const chatMessageListQuerySchema = z
  .object({
    beforeSeq: chatSeqSchema.optional(),
    afterSeq: chatSeqSchema.optional(),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(CHAT_LIMITS.maxPageLimit)
      .optional()
      .default(CHAT_LIMITS.defaultPageLimit),
  })
  .superRefine((data, ctx) => {
    if (data.beforeSeq !== undefined && data.afterSeq !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['beforeSeq'],
        message: 'beforeSeq and afterSeq cannot be used together',
      })
    }
  })

export const createChatMessageSchema = z
  .object({
    body: z.string().trim().max(CHAT_LIMITS.maxMessageBodyLength),
    attachmentIds: attachmentIdsSchema.optional(),
    /** Optional client-generated idempotency key for safe send retries. */
    clientMessageId: z.string().trim().min(1).max(64).optional(),
    linkedThreadId: z.uuid().nullable().optional(),
    linkedComponentSlug: catalogSlugSchema.nullable().optional(),
  })
  .superRefine(requireWordsOrPicture(1))

export const markChatReadSchema = z.object({
  lastReadSeq: chatSeqSchema,
})

export const chatChannelListResponseSchema = z.object({
  items: z.array(chatChannelSchema),
})

export const chatMessageListResponseSchema = z.object({
  items: z.array(chatMessageSchema),
  hasMore: z.boolean(),
})

export const chatReadStateResponseSchema = z.object({
  channelId: z.uuid(),
  lastReadSeq: chatSeqSchema,
})

export type ChatChannelSlug = z.infer<typeof chatChannelSlugSchema>
export type ChatChannel = z.infer<typeof chatChannelSchema>
export type ChatMessage = z.infer<typeof chatMessageSchema>
export type ChatMessageListQuery = z.infer<typeof chatMessageListQuerySchema>
export type CreateChatMessageRequest = z.infer<typeof createChatMessageSchema>
export type MarkChatReadRequest = z.infer<typeof markChatReadSchema>
export type ChatChannelListResponse = z.infer<typeof chatChannelListResponseSchema>
export type ChatMessageListResponse = z.infer<typeof chatMessageListResponseSchema>
export type ChatReadStateResponse = z.infer<typeof chatReadStateResponseSchema>
