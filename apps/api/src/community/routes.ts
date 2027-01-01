import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  catalogSlugSchema,
  createReplySchema,
  createThreadSchema,
  FORUM_LIMITS,
  forumCategoriesResponseSchema,
  joinedComponentMutationResponseSchema,
  joinedComponentsResponseSchema,
  likedThreadsResponseSchema,
  pageNumberSchema,
  pageSizeNumberSchema,
  reactToThreadSchema,
  replyListResponseSchema,
  type ThreadSummary,
  threadDetailResponseSchema,
  threadListQuerySchema,
  threadListResponseSchema,
  threadReactionResponseSchema,
  updateThreadSchema,
} from '@marketplace/shared'
import { and, desc, eq } from 'drizzle-orm'
import express from 'express'
import { z } from 'zod'
import { ApiHttpError } from '../errors'
import { createRateLimiter } from '../rate-limit'
import type { CommunityMedia } from './attachments'
import {
  createForumReply,
  createForumThread,
  getForumThreadById,
  listForumCategories,
  listForumReplies,
  listForumThreads,
  softDeleteForumReply,
  softDeleteForumThread,
  updateForumThread,
} from './queries'
import { countReactions, listOwnReactions, setReaction } from './reactions'

const TEN_MINUTES_MS = 10 * 60 * 1000
const uuidSchema = z.uuid()

export interface CommunityRouterOptions {
  requireDb: () => DatabaseHandle
  media: CommunityMedia
  authGuard: express.RequestHandler[]
  now: () => Date
  enableRateLimit: boolean
}

function parseUuidParam(raw: unknown, label: string): string {
  const parsed = uuidSchema.safeParse(raw)
  if (!parsed.success) {
    throw new ApiHttpError(404, 'NOT_FOUND', `${label} not found`)
  }
  return parsed.data
}

export function validationError(
  error: z.ZodError,
  code: 'VALIDATION_QUERY' | 'VALIDATION_BODY',
): ApiHttpError {
  const details = error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.map(String).join('.') : '(root)'
    return `${path}: ${issue.message}`
  })
  return new ApiHttpError(
    code === 'VALIDATION_QUERY' ? 400 : 422,
    code,
    'Invalid request',
    details.slice(0, 10),
  )
}

/** Creates the `/community` Express router (Forum REST endpoints, issue #430 Slice 2). */
export function createCommunityRouter(options: CommunityRouterOptions): express.Router {
  const router = express.Router()
  const { requireDb, media, authGuard, now, enableRateLimit } = options

  /** Adds the pictures and the reactions, which live in their own tables. */
  const complete = async <T extends ThreadSummary>(threads: readonly T[]) => {
    const db = requireDb()
    const [items, counts] = await Promise.all([
      media.attach(db, 'threadId', threads),
      countReactions(
        db,
        threads.map(({ id }) => id),
      ),
    ])
    return items.map((item) => ({ ...item, reactionCounts: counts.get(item.id) ?? {} }))
  }
  const completeOne = async <T extends ThreadSummary>(thread: T) => (await complete([thread]))[0]

  // Per-user write rate limits per RFC-01: 5 threads / 10 min, 15 replies / 10 min.
  const threadCreateLimiter: express.RequestHandler = enableRateLimit
    ? createRateLimiter({
        now: () => now().getTime(),
        rules: {
          default: { bucket: 'community-thread-create', windowMs: TEN_MINUTES_MS, maxRequests: 5 },
        },
      })
    : (_req, _res, next) => next()

  const replyCreateLimiter: express.RequestHandler = enableRateLimit
    ? createRateLimiter({
        now: () => now().getTime(),
        rules: {
          default: { bucket: 'community-reply-create', windowMs: TEN_MINUTES_MS, maxRequests: 15 },
        },
      })
    : (_req, _res, next) => next()

  router.get('/categories', async (_req, res) => {
    const items = await listForumCategories(requireDb())
    res.status(200).json(forumCategoriesResponseSchema.parse({ items }))
  })

  router.get('/threads', async (req, res) => {
    const parsed = threadListQuerySchema.safeParse(req.query)
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_QUERY')
    const { items, total } = await listForumThreads(requireDb(), parsed.data)
    res.status(200).json(
      threadListResponseSchema.parse({
        items: await complete(items),
        page: parsed.data.page,
        pageSize: parsed.data.pageSize,
        total,
      }),
    )
  })

  router.get('/threads/:id', async (req, res) => {
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const loaded = await getForumThreadById(requireDb(), threadId)
    if (!loaded) throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
    const { items: replies } = await listForumReplies(
      requireDb(),
      threadId,
      1,
      FORUM_LIMITS.defaultInitialReplies,
    )
    res.status(200).json(
      threadDetailResponseSchema.parse({
        thread: await completeOne(loaded.detail),
        replies: await media.attach(requireDb(), 'replyId', replies),
      }),
    )
  })

  router.get('/threads/:id/replies', async (req, res) => {
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const pageParsed = pageNumberSchema.optional().default(1).safeParse(req.query.page)
    const sizeParsed = pageSizeNumberSchema
      .optional()
      .default(FORUM_LIMITS.defaultInitialReplies)
      .safeParse(req.query.pageSize)
    if (!pageParsed.success) throw validationError(pageParsed.error, 'VALIDATION_QUERY')
    if (!sizeParsed.success) throw validationError(sizeParsed.error, 'VALIDATION_QUERY')

    const loaded = await getForumThreadById(requireDb(), threadId)
    if (!loaded) throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
    const { items, total } = await listForumReplies(
      requireDb(),
      threadId,
      pageParsed.data,
      sizeParsed.data,
    )
    res.status(200).json(
      replyListResponseSchema.parse({
        items: await media.attach(requireDb(), 'replyId', items),
        page: pageParsed.data,
        pageSize: sizeParsed.data,
        total,
      }),
    )
  })

  router.post('/threads', ...authGuard, threadCreateLimiter, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const parsed = createThreadSchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')

    const result = await createForumThread(
      requireDb(),
      media,
      { userId: session.user.id, role: session.user.role ?? 'user' },
      parsed.data,
      now(),
    )
    if (!result.ok) {
      if (result.code === 'FORBIDDEN_MOD_ONLY') {
        throw new ApiHttpError(403, 'FORBIDDEN', 'Only moderators can post in this category')
      }
      if (result.code === 'COMPONENT_NOT_FOUND') {
        throw new ApiHttpError(422, 'COMPONENT_NOT_FOUND', 'Referenced component does not exist')
      }
      throw new ApiHttpError(404, 'NOT_FOUND', 'Category not found')
    }
    res.status(201).json({ thread: await completeOne(result.thread) })
  })

  router.patch('/threads/:id', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const parsed = updateThreadSchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')

    const result = await updateForumThread(
      requireDb(),
      { userId: session.user.id, role: session.user.role ?? 'user' },
      threadId,
      parsed.data,
      now(),
    )
    if (!result.ok) {
      if (result.code === 'NOT_FOUND') {
        throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
      }
      if (result.code === 'FORBIDDEN') {
        throw new ApiHttpError(403, 'FORBIDDEN', 'Not allowed to update this thread')
      }
      if (result.code === 'INVALID_ACCEPTED_REPLY') {
        throw new ApiHttpError(
          422,
          'INVALID_ACCEPTED_REPLY',
          'Accepted reply must belong to this thread and not be deleted',
        )
      }
      if (result.code === 'ACCEPTED_REPLY_NOT_QUESTION') {
        throw new ApiHttpError(
          422,
          'ACCEPTED_REPLY_NOT_QUESTION',
          'Accepted reply is only valid on question threads',
        )
      }
      throw new ApiHttpError(422, 'INVALID_IDEA_STATUS', 'ideaStatus is only valid on idea threads')
    }
    res.status(200).json({ thread: await completeOne(result.thread) })
  })

  router.delete('/threads/:id', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const outcome = await softDeleteForumThread(
      requireDb(),
      { userId: session.user.id, role: session.user.role ?? 'user' },
      threadId,
      now(),
    )
    if (outcome === 'not_found') throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
    if (outcome === 'forbidden') {
      throw new ApiHttpError(403, 'FORBIDDEN', 'Not allowed to delete this thread')
    }
    await media.removeFromThread(requireDb(), threadId)
    res.status(204).end()
  })

  router.post('/threads/:id/replies', ...authGuard, replyCreateLimiter, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const parsed = createReplySchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')

    const result = await createForumReply(
      requireDb(),
      media,
      { userId: session.user.id },
      threadId,
      parsed.data,
      now(),
    )
    if (!result.ok) {
      if (result.code === 'THREAD_NOT_FOUND') {
        throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
      }
      if (result.code === 'THREAD_LOCKED') {
        throw new ApiHttpError(409, 'THREAD_LOCKED', 'Thread is locked')
      }
      if (result.code === 'PARENT_NOT_FOUND') {
        throw new ApiHttpError(404, 'NOT_FOUND', 'Parent reply not found in this thread')
      }
      if (result.code === 'PARENT_DELETED') {
        throw new ApiHttpError(422, 'PARENT_DELETED', 'Cannot reply to a deleted reply')
      }
      throw new ApiHttpError(422, 'MAX_DEPTH_EXCEEDED', 'Maximum reply nesting depth exceeded')
    }
    const [reply] = await media.attach(requireDb(), 'replyId', [result.reply])
    res.status(201).json({ reply })
  })

  router.delete('/threads/:id/replies/:replyId', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const replyId = parseUuidParam(req.params.replyId, 'Reply')
    const outcome = await softDeleteForumReply(
      requireDb(),
      { userId: session.user.id, role: session.user.role ?? 'user' },
      threadId,
      replyId,
      now(),
    )
    if (outcome === 'not_found') throw new ApiHttpError(404, 'NOT_FOUND', 'Reply not found')
    if (outcome === 'forbidden') {
      throw new ApiHttpError(403, 'FORBIDDEN', 'Not allowed to delete this reply')
    }
    await media.removeFrom(requireDb(), 'replyId', replyId)
    res.status(204).end()
  })

  router.post('/threads/:id/reactions', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const parsed = reactToThreadSchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')
    const result = await setReaction(requireDb(), threadId, session.user.id, parsed.data.kind)
    if (!result) throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
    res.status(200).json(threadReactionResponseSchema.parse(result))
  })

  router.delete('/threads/:id/reactions', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const threadId = parseUuidParam(req.params.id, 'Thread')
    const result = await setReaction(requireDb(), threadId, session.user.id, null)
    if (!result) throw new ApiHttpError(404, 'NOT_FOUND', 'Thread not found')
    res.status(200).json(threadReactionResponseSchema.parse(result))
  })

  router.get('/reactions', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const reactions = await listOwnReactions(requireDb(), session.user.id)
    const threadIds = reactions.map(({ threadId }) => threadId)
    res.status(200).json(likedThreadsResponseSchema.parse({ threadIds, reactions }))
  })

  router.get('/memberships', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const rows = await requireDb()
      .db.select({ slug: schema.userJoinedComponents.componentSlug })
      .from(schema.userJoinedComponents)
      .where(eq(schema.userJoinedComponents.userId, session.user.id))
      .orderBy(desc(schema.userJoinedComponents.joinedAt))

    res
      .status(200)
      .json(joinedComponentsResponseSchema.parse({ slugs: rows.map((row) => row.slug) }))
  })

  router.put('/memberships/:slug', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const parsedSlug = catalogSlugSchema.safeParse(req.params.slug)
    if (!parsedSlug.success) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    const slug = parsedSlug.data
    const db = requireDb().db

    const existing = await db
      .select({ slug: schema.components.slug })
      .from(schema.components)
      .where(and(eq(schema.components.slug, slug), eq(schema.components.isPublished, true)))
      .limit(1)
    if (existing.length === 0) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }

    await db
      .insert(schema.userJoinedComponents)
      .values({ userId: session.user.id, componentSlug: slug })
      .onConflictDoNothing()

    res.status(200).json(joinedComponentMutationResponseSchema.parse({ slug, joined: true }))
  })

  router.delete('/memberships/:slug', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const parsedSlug = catalogSlugSchema.safeParse(req.params.slug)
    if (!parsedSlug.success) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    const slug = parsedSlug.data

    await requireDb()
      .db.delete(schema.userJoinedComponents)
      .where(
        and(
          eq(schema.userJoinedComponents.userId, session.user.id),
          eq(schema.userJoinedComponents.componentSlug, slug),
        ),
      )

    res.status(200).json(joinedComponentMutationResponseSchema.parse({ slug, joined: false }))
  })

  return router
}
