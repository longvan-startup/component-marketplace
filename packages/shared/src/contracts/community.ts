/**
 * contracts/community.ts — public API contract for Community Forum (RFC-01, #430).
 *
 * Shared source of truth for `apps/api`, `apps/web`, and `apps/mobile`.
 * Never exposes internal user fields (`email`, `role`, `emailVerified`, tokens).
 */

import { z } from 'zod'
import { catalogSlugSchema } from './catalog'
import { pageNumberSchema, pageSizeNumberSchema } from './common'
import {
  attachmentIdsSchema,
  communityAttachmentsSchema,
  reactionCountsSchema,
  reactionKindSchema,
  requireWordsOrPicture,
} from './community-media'

export const FORUM_LIMITS = {
  maxReplyDepth: 4,
  maxThreadTitleLength: 160,
  maxThreadBodyLength: 10_000,
  maxReplyBodyLength: 4_000,
  maxThreadTags: 8,
  maxTagLength: 32,
  defaultInitialReplies: 50,
} as const

export const forumCategorySlugSchema = z.enum([
  'help',
  'showcase',
  'ideas',
  'feedback',
  'announcements',
])

export const forumThreadTypeSchema = z.enum([
  'question',
  'showcase',
  'idea',
  'feedback',
  'announcement',
])

/**
 * Lifecycle status for `idea` threads only.
 * `null` means `"submitted"` **only when `threadType === 'idea'`**; for all
 * other thread types, `ideaStatus` MUST always be `null` (also enforced by a
 * DB CHECK constraint).
 */
export const forumIdeaStatusSchema = z.enum(['planned', 'in_progress', 'released', 'rejected'])

export const forumSortSchema = z.enum(['active', 'newest', 'top'])

export const publicAuthorBadgeSchema = z.enum(['core', 'pro'])

/** Public author representation; never includes `email` or internal `role`. */
export const publicAuthorSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(100),
  image: z.union([z.url(), z.null()]).optional(),
  badge: publicAuthorBadgeSchema.optional(),
})

export const CATEGORY_TO_THREAD_TYPE: Record<
  z.infer<typeof forumCategorySlugSchema>,
  z.infer<typeof forumThreadTypeSchema>
> = {
  help: 'question',
  showcase: 'showcase',
  ideas: 'idea',
  feedback: 'feedback',
  announcements: 'announcement',
}

export const forumCategorySchema = z.object({
  id: z.uuid().optional(),
  slug: forumCategorySlugSchema,
  name: z.string().min(1).max(80).optional(),
  description: z.string().max(240).optional(),
  defaultThreadType: forumThreadTypeSchema,
  modOnly: z.boolean().optional(),
})

const threadTagSchema = z
  .string()
  .trim()
  .min(1)
  .max(FORUM_LIMITS.maxTagLength)
  .transform((value) => value.toLowerCase())

export const threadSummarySchema = z.object({
  id: z.uuid(),
  slug: z.string().min(1).max(120),
  title: z.string().min(1).max(FORUM_LIMITS.maxThreadTitleLength),
  excerpt: z.string().max(240),
  categorySlug: forumCategorySlugSchema,
  threadType: forumThreadTypeSchema,
  author: publicAuthorSchema.nullable(),
  componentSlug: catalogSlugSchema.nullable(),
  tags: z.array(z.string().min(1).max(FORUM_LIMITS.maxTagLength)).max(FORUM_LIMITS.maxThreadTags),
  /** `"submitted"` when `null` on `idea` threads; always `null` on other types. */
  ideaStatus: forumIdeaStatusSchema.nullable(),
  releasedComponentSlug: catalogSlugSchema.nullable().optional(),
  acceptedReplyId: z.uuid().nullable().optional(),
  isLocked: z.boolean(),
  isPinned: z.boolean(),
  replyCount: z.number().int().nonnegative(),
  /** Everyone who reacted, whatever the kind. */
  upvoteCount: z.number().int().nonnegative(),
  reactionCounts: reactionCountsSchema.optional(),
  attachments: communityAttachmentsSchema.optional(),
  lastActivityAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const threadSchema = threadSummarySchema.extend({
  body: z.string().max(FORUM_LIMITS.maxThreadBodyLength),
})

export const replySchema = z.object({
  id: z.uuid(),
  threadId: z.uuid(),
  parentReplyId: z.uuid().nullable(),
  author: publicAuthorSchema.nullable(),
  body: z.string().max(FORUM_LIMITS.maxReplyBodyLength),
  depth: z.number().int().min(0).max(FORUM_LIMITS.maxReplyDepth),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  isDeleted: z.boolean(),
  attachments: communityAttachmentsSchema.optional(),
})

export const threadListQuerySchema = z.object({
  category: forumCategorySlugSchema.optional(),
  componentSlug: catalogSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
  sort: forumSortSchema.optional().default('active'),
  page: pageNumberSchema.optional().default(1),
  pageSize: pageSizeNumberSchema.optional().default(12),
})

export const createThreadSchema = z
  .object({
    title: z.string().trim().min(3).max(FORUM_LIMITS.maxThreadTitleLength),
    body: z.string().trim().max(FORUM_LIMITS.maxThreadBodyLength),
    attachmentIds: attachmentIdsSchema.optional(),
    categorySlug: forumCategorySlugSchema,
    threadType: forumThreadTypeSchema.optional(),
    componentSlug: catalogSlugSchema.nullable().optional(),
    tags: z.array(threadTagSchema).max(FORUM_LIMITS.maxThreadTags).optional().default([]),
  })
  .superRefine(requireWordsOrPicture(10))
  .superRefine((data, ctx) => {
    const expectedType = CATEGORY_TO_THREAD_TYPE[data.categorySlug]
    if (data.threadType !== undefined && data.threadType !== expectedType) {
      ctx.addIssue({
        code: 'custom',
        path: ['threadType'],
        message: `threadType must be "${expectedType}" for category "${data.categorySlug}"`,
      })
    }
  })

export const updateThreadSchema = z.object({
  title: z.string().trim().min(3).max(FORUM_LIMITS.maxThreadTitleLength).optional(),
  body: z.string().trim().min(10).max(FORUM_LIMITS.maxThreadBodyLength).optional(),
  tags: z.array(threadTagSchema).max(FORUM_LIMITS.maxThreadTags).optional(),
  acceptedReplyId: z.uuid().nullable().optional(),
  ideaStatus: forumIdeaStatusSchema.nullable().optional(),
  releasedComponentSlug: catalogSlugSchema.nullable().optional(),
  isLocked: z.boolean().optional(),
  isPinned: z.boolean().optional(),
})

/** Client never submits `depth`; the server computes it from `parentReplyId`. */
export const createReplySchema = z
  .object({
    parentReplyId: z.uuid().nullable().optional(),
    body: z.string().trim().max(FORUM_LIMITS.maxReplyBodyLength),
    attachmentIds: attachmentIdsSchema.optional(),
  })
  .superRefine(requireWordsOrPicture(1))

export const forumCategoriesResponseSchema = z.object({
  items: z.array(forumCategorySchema),
})

export const threadListResponseSchema = z.object({
  items: z.array(threadSummarySchema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().nonnegative(),
})

export const threadDetailResponseSchema = z.object({
  thread: threadSchema,
  replies: z.array(replySchema),
})

export const replyListResponseSchema = z.object({
  items: z.array(replySchema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().nonnegative(),
})

export const threadReactionResponseSchema = z.object({
  threadId: z.uuid(),
  upvoteCount: z.number().int().nonnegative(),
  upvoted: z.boolean(),
  reaction: reactionKindSchema.nullable().optional(),
  reactionCounts: reactionCountsSchema.optional(),
})

/** Body of `POST /community/threads/:id/reactions`; an empty body is a like. */
export const reactToThreadSchema = z.object({
  kind: reactionKindSchema.optional().default('like'),
})

/** Threads the signed-in user has liked, newest like first (`GET /community/reactions`). */
export const likedThreadsResponseSchema = z.object({
  threadIds: z.array(z.uuid()),
  reactions: z.array(z.object({ threadId: z.uuid(), kind: reactionKindSchema })).optional(),
})

/* ------------------------------------------------------------------ */
/* Joined component community groups (issue #439 §3)                   */
/* ------------------------------------------------------------------ */

export const joinedComponentsResponseSchema = z.object({
  slugs: z.array(catalogSlugSchema),
})

export const joinedComponentMutationResponseSchema = z.object({
  slug: catalogSlugSchema,
  joined: z.boolean(),
})

export type ForumCategorySlug = z.infer<typeof forumCategorySlugSchema>
export type ForumThreadType = z.infer<typeof forumThreadTypeSchema>
export type ForumIdeaStatus = z.infer<typeof forumIdeaStatusSchema>
export type ForumSort = z.infer<typeof forumSortSchema>
export type PublicAuthorBadge = z.infer<typeof publicAuthorBadgeSchema>
export type PublicAuthor = z.infer<typeof publicAuthorSchema>
export type ForumCategory = z.infer<typeof forumCategorySchema>
export type ThreadSummary = z.infer<typeof threadSummarySchema>
export type ThreadDetail = z.infer<typeof threadSchema>
export type ForumReply = z.infer<typeof replySchema>
export type ThreadListQuery = z.infer<typeof threadListQuerySchema>
export type CreateThreadRequest = z.infer<typeof createThreadSchema>
export type UpdateThreadRequest = z.infer<typeof updateThreadSchema>
export type CreateReplyRequest = z.infer<typeof createReplySchema>
export type ThreadListResponse = z.infer<typeof threadListResponseSchema>
export type ThreadDetailResponse = z.infer<typeof threadDetailResponseSchema>
export type ReplyListResponse = z.infer<typeof replyListResponseSchema>
export type ThreadReactionResponse = z.infer<typeof threadReactionResponseSchema>
export type LikedThreadsResponse = z.infer<typeof likedThreadsResponseSchema>
export type JoinedComponentsResponse = z.infer<typeof joinedComponentsResponseSchema>
export type JoinedComponentMutationResponse = z.infer<typeof joinedComponentMutationResponseSchema>
