import { randomBytes } from 'node:crypto'
import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  CATEGORY_TO_THREAD_TYPE,
  type CreateReplyRequest,
  type CreateThreadRequest,
  FORUM_LIMITS,
  type ForumCategory,
  type ForumReply,
  type PublicAuthor,
  type ThreadDetail,
  type ThreadListQuery,
  type ThreadSummary,
  type UpdateThreadRequest,
} from '@marketplace/shared'
import { and, asc, desc, eq, ilike, or, type SQL, sql } from 'drizzle-orm'
import { createNotification } from './notifications'

const { components, forumCategories, forumReactions, forumReplies, forumThreads, users } = schema

/** Likes older than this many no longer show as liked. */
const MAX_LIKED_THREADS = 1000

export interface AuthorRow {
  id: string
  name: string
  image: string | null
  role: 'user' | 'seller' | 'admin'
}

/** Pure helper: maps DB user fields into public author DTO (never exposes email or role). */
export function mapPublicAuthor(author: AuthorRow | null): PublicAuthor | null {
  if (!author) return null
  return {
    id: author.id,
    name: author.name.slice(0, 100),
    image: author.image ?? null,
    ...(author.role === 'admin' ? { badge: 'core' as const } : {}),
  }
}

/** Pure helper: builds a URL-safe kebab slug from a thread title plus a short unique suffix. */
export function buildThreadSlug(title: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
  const suffix = randomBytes(4).toString('hex')
  return base ? `${base}-${suffix}` : `thread-${suffix}`
}

/** Pure helper: trims and collapses whitespace for thread feed excerpts. */
export function buildThreadExcerpt(body: string): string {
  const collapsed = body.replace(/\s+/g, ' ').trim()
  return collapsed.length <= 240 ? collapsed : `${collapsed.slice(0, 237)}...`
}

function mapThreadSummary(row: {
  id: string
  slug: string
  title: string
  excerpt: string
  categorySlug: ForumCategory['slug']
  threadType: ThreadSummary['threadType']
  author: AuthorRow | null
  componentSlug: string | null
  tags: string[]
  ideaStatus: ThreadSummary['ideaStatus']
  releasedComponentSlug: string | null
  acceptedReplyId: string | null
  isLocked: boolean
  isPinned: boolean
  replyCount: number
  upvoteCount: number
  lastActivityAt: Date
  createdAt: Date
  updatedAt: Date
}): ThreadSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    categorySlug: row.categorySlug,
    threadType: row.threadType,
    author: mapPublicAuthor(row.author),
    componentSlug: row.componentSlug,
    tags: row.tags,
    ideaStatus: row.ideaStatus,
    releasedComponentSlug: row.releasedComponentSlug,
    acceptedReplyId: row.acceptedReplyId,
    isLocked: row.isLocked,
    isPinned: row.isPinned,
    replyCount: row.replyCount,
    upvoteCount: row.upvoteCount,
    lastActivityAt: row.lastActivityAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapReply(row: {
  id: string
  threadId: string
  parentReplyId: string | null
  authorId: string | null
  authorName: string | null
  authorImage: string | null
  authorRole: 'user' | 'seller' | 'admin' | null
  body: string
  depth: number
  isDeleted: boolean
  createdAt: Date
  updatedAt: Date
}): ForumReply {
  const author: AuthorRow | null =
    !row.isDeleted && row.authorId && row.authorName && row.authorRole
      ? {
          id: row.authorId,
          name: row.authorName,
          image: row.authorImage,
          role: row.authorRole,
        }
      : null
  return {
    id: row.id,
    threadId: row.threadId,
    parentReplyId: row.parentReplyId,
    author: mapPublicAuthor(author),
    body: row.isDeleted ? '' : row.body,
    depth: row.depth,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isDeleted: row.isDeleted,
  }
}

/** Lists all seeded forum categories in display order. */
export async function listForumCategories(db: DatabaseHandle): Promise<ForumCategory[]> {
  const rows = await db.db
    .select({
      id: forumCategories.id,
      slug: forumCategories.slug,
      name: forumCategories.name,
      description: forumCategories.description,
      defaultThreadType: forumCategories.defaultThreadType,
      modOnly: forumCategories.modOnly,
    })
    .from(forumCategories)
    .orderBy(asc(forumCategories.sortOrder), asc(forumCategories.slug))

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug as ForumCategory['slug'],
    name: row.name,
    description: row.description,
    defaultThreadType: row.defaultThreadType,
    modOnly: row.modOnly,
  }))
}

/** Lists non-deleted forum threads with filtering, sorting, and id-tiebroken pagination. */
export async function listForumThreads(
  db: DatabaseHandle,
  query: ThreadListQuery,
): Promise<{ items: ThreadSummary[]; total: number }> {
  const conditions: SQL[] = [eq(forumThreads.isDeleted, false)]
  if (query.category) {
    conditions.push(eq(forumCategories.slug, query.category))
  }
  if (query.componentSlug) {
    conditions.push(eq(components.slug, query.componentSlug))
  }
  if (query.q && query.q.length > 0) {
    const pattern = `%${query.q.replace(/[%_\\]/g, '\\$&')}%`
    const search = or(
      ilike(forumThreads.title, pattern),
      ilike(forumThreads.excerpt, pattern),
      sql`exists (select 1 from unnest(${forumThreads.tags}) as tag where tag ilike ${pattern})`,
    )
    if (search) conditions.push(search)
  }

  const whereClause = and(...conditions)
  const orderBy =
    query.sort === 'top'
      ? [desc(forumThreads.isPinned), desc(forumThreads.upvoteCount), desc(forumThreads.id)]
      : query.sort === 'newest'
        ? [desc(forumThreads.isPinned), desc(forumThreads.createdAt), desc(forumThreads.id)]
        : [desc(forumThreads.isPinned), desc(forumThreads.lastActivityAt), desc(forumThreads.id)]

  const [countRow] = await db.db
    .select({ total: sql<number>`count(*)::int` })
    .from(forumThreads)
    .innerJoin(forumCategories, eq(forumThreads.categoryId, forumCategories.id))
    .leftJoin(components, eq(forumThreads.componentId, components.id))
    .where(whereClause)

  const rows = await db.db
    .select({
      id: forumThreads.id,
      slug: forumThreads.slug,
      title: forumThreads.title,
      excerpt: forumThreads.excerpt,
      categorySlug: forumCategories.slug,
      threadType: forumThreads.threadType,
      authorId: users.id,
      authorName: users.name,
      authorImage: users.image,
      authorRole: users.role,
      componentSlug: components.slug,
      tags: forumThreads.tags,
      ideaStatus: forumThreads.ideaStatus,
      releasedComponentSlug: forumThreads.releasedComponentSlug,
      acceptedReplyId: forumThreads.acceptedReplyId,
      isLocked: forumThreads.isLocked,
      isPinned: forumThreads.isPinned,
      replyCount: forumThreads.replyCount,
      upvoteCount: forumThreads.upvoteCount,
      lastActivityAt: forumThreads.lastActivityAt,
      createdAt: forumThreads.createdAt,
      updatedAt: forumThreads.updatedAt,
    })
    .from(forumThreads)
    .innerJoin(forumCategories, eq(forumThreads.categoryId, forumCategories.id))
    .leftJoin(users, eq(forumThreads.authorId, users.id))
    .leftJoin(components, eq(forumThreads.componentId, components.id))
    .where(whereClause)
    .orderBy(...orderBy)
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize)

  return {
    total: countRow?.total ?? 0,
    items: rows.map((row) =>
      mapThreadSummary({
        ...row,
        categorySlug: row.categorySlug as ForumCategory['slug'],
        author:
          row.authorId && row.authorName && row.authorRole
            ? {
                id: row.authorId,
                name: row.authorName,
                image: row.authorImage,
                role: row.authorRole,
              }
            : null,
      }),
    ),
  }
}

/** Loads a single non-deleted thread detail by UUID. Returns null if missing or soft-deleted. */
export async function getForumThreadById(
  db: DatabaseHandle,
  threadId: string,
): Promise<{ detail: ThreadDetail; authorId: string | null } | null> {
  const [row] = await db.db
    .select({
      id: forumThreads.id,
      slug: forumThreads.slug,
      title: forumThreads.title,
      body: forumThreads.body,
      excerpt: forumThreads.excerpt,
      categorySlug: forumCategories.slug,
      threadType: forumThreads.threadType,
      authorId: forumThreads.authorId,
      authorUserId: users.id,
      authorName: users.name,
      authorImage: users.image,
      authorRole: users.role,
      componentSlug: components.slug,
      tags: forumThreads.tags,
      ideaStatus: forumThreads.ideaStatus,
      releasedComponentSlug: forumThreads.releasedComponentSlug,
      acceptedReplyId: forumThreads.acceptedReplyId,
      isLocked: forumThreads.isLocked,
      isPinned: forumThreads.isPinned,
      replyCount: forumThreads.replyCount,
      upvoteCount: forumThreads.upvoteCount,
      lastActivityAt: forumThreads.lastActivityAt,
      createdAt: forumThreads.createdAt,
      updatedAt: forumThreads.updatedAt,
    })
    .from(forumThreads)
    .innerJoin(forumCategories, eq(forumThreads.categoryId, forumCategories.id))
    .leftJoin(users, eq(forumThreads.authorId, users.id))
    .leftJoin(components, eq(forumThreads.componentId, components.id))
    .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
    .limit(1)

  if (!row) return null
  const summary = mapThreadSummary({
    ...row,
    categorySlug: row.categorySlug as ForumCategory['slug'],
    author:
      row.authorUserId && row.authorName && row.authorRole
        ? {
            id: row.authorUserId,
            name: row.authorName,
            image: row.authorImage,
            role: row.authorRole,
          }
        : null,
  })
  return {
    authorId: row.authorId,
    detail: { ...summary, body: row.body },
  }
}

/** Lists replies for a thread ordered chronologically with `id` tie-breaker. */
export async function listForumReplies(
  db: DatabaseHandle,
  threadId: string,
  page: number,
  pageSize: number,
): Promise<{ items: ForumReply[]; total: number }> {
  const [countRow] = await db.db
    .select({ total: sql<number>`count(*)::int` })
    .from(forumReplies)
    .where(eq(forumReplies.threadId, threadId))

  const rows = await db.db
    .select({
      id: forumReplies.id,
      threadId: forumReplies.threadId,
      parentReplyId: forumReplies.parentReplyId,
      authorId: users.id,
      authorName: users.name,
      authorImage: users.image,
      authorRole: users.role,
      body: forumReplies.body,
      depth: forumReplies.depth,
      isDeleted: forumReplies.isDeleted,
      createdAt: forumReplies.createdAt,
      updatedAt: forumReplies.updatedAt,
    })
    .from(forumReplies)
    .leftJoin(users, eq(forumReplies.authorId, users.id))
    .where(eq(forumReplies.threadId, threadId))
    .orderBy(asc(forumReplies.createdAt), asc(forumReplies.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  return {
    total: countRow?.total ?? 0,
    items: rows.map(mapReply),
  }
}

export type CreateThreadResult =
  | { ok: true; thread: ThreadDetail }
  | { ok: false; code: 'CATEGORY_NOT_FOUND' | 'FORBIDDEN_MOD_ONLY' | 'COMPONENT_NOT_FOUND' }

/** Creates a new forum thread after enforcing `modOnly` and optional component lookup. */
export async function createForumThread(
  db: DatabaseHandle,
  actor: { userId: string; role: 'user' | 'seller' | 'admin' },
  input: CreateThreadRequest,
  now: Date,
): Promise<CreateThreadResult> {
  const [category] = await db.db
    .select()
    .from(forumCategories)
    .where(eq(forumCategories.slug, input.categorySlug))
    .limit(1)
  if (!category) return { ok: false, code: 'CATEGORY_NOT_FOUND' }
  if (category.modOnly && actor.role !== 'admin') {
    return { ok: false, code: 'FORBIDDEN_MOD_ONLY' }
  }

  let componentId: string | null = null
  if (input.componentSlug) {
    const [component] = await db.db
      .select({ id: components.id })
      .from(components)
      .where(eq(components.slug, input.componentSlug))
      .limit(1)
    if (!component) return { ok: false, code: 'COMPONENT_NOT_FOUND' }
    componentId = component.id
  }

  const threadType = CATEGORY_TO_THREAD_TYPE[input.categorySlug]
  const [inserted] = await db.db
    .insert(forumThreads)
    .values({
      slug: buildThreadSlug(input.title),
      title: input.title,
      body: input.body,
      excerpt: buildThreadExcerpt(input.body),
      categoryId: category.id,
      threadType,
      authorId: actor.userId,
      componentId,
      tags: input.tags,
      ideaStatus: null,
      replyCount: 0,
      upvoteCount: 0,
      lastActivityAt: now,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: forumThreads.id })

  if (!inserted) throw new Error('Failed to create forum thread')
  const loaded = await getForumThreadById(db, inserted.id)
  if (!loaded) throw new Error('Created forum thread missing')
  return { ok: true, thread: loaded.detail }
}

export type UpdateThreadResult =
  | { ok: true; thread: ThreadDetail }
  | {
      ok: false
      code:
        | 'NOT_FOUND'
        | 'FORBIDDEN'
        | 'INVALID_ACCEPTED_REPLY'
        | 'INVALID_IDEA_STATUS_TARGET'
        | 'ACCEPTED_REPLY_NOT_QUESTION'
    }

/** Updates a forum thread with author/admin permission checks and DB-level target validation. */
export async function updateForumThread(
  db: DatabaseHandle,
  actor: { userId: string; role: 'user' | 'seller' | 'admin' },
  threadId: string,
  input: UpdateThreadRequest,
  now: Date,
): Promise<UpdateThreadResult> {
  const [existing] = await db.db
    .select()
    .from(forumThreads)
    .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
    .limit(1)
  if (!existing) return { ok: false, code: 'NOT_FOUND' }

  const isAdmin = actor.role === 'admin'
  const isAuthor = existing.authorId === actor.userId
  const touchesModField =
    input.isPinned !== undefined ||
    input.isLocked !== undefined ||
    input.ideaStatus !== undefined ||
    input.releasedComponentSlug !== undefined
  const touchesAuthorField =
    input.title !== undefined ||
    input.body !== undefined ||
    input.tags !== undefined ||
    input.acceptedReplyId !== undefined

  if (touchesModField && !isAdmin) return { ok: false, code: 'FORBIDDEN' }
  if (touchesAuthorField && !isAuthor && !isAdmin) return { ok: false, code: 'FORBIDDEN' }

  if (
    input.ideaStatus !== undefined &&
    input.ideaStatus !== null &&
    existing.threadType !== 'idea'
  ) {
    return { ok: false, code: 'INVALID_IDEA_STATUS_TARGET' }
  }

  let acceptedAuthorId: string | null = null
  if (input.acceptedReplyId !== undefined) {
    if (existing.threadType !== 'question') {
      return { ok: false, code: 'ACCEPTED_REPLY_NOT_QUESTION' }
    }
    if (input.acceptedReplyId !== null) {
      const [reply] = await db.db
        .select({ authorId: forumReplies.authorId, isDeleted: forumReplies.isDeleted })
        .from(forumReplies)
        .where(and(eq(forumReplies.id, input.acceptedReplyId), eq(forumReplies.threadId, threadId)))
        .limit(1)
      if (!reply || reply.isDeleted) {
        return { ok: false, code: 'INVALID_ACCEPTED_REPLY' }
      }
      acceptedAuthorId = reply.authorId
    }
  }

  await db.db.transaction(async (tx) => {
    await tx
      .update(forumThreads)
      .set({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.body !== undefined
          ? { body: input.body, excerpt: buildThreadExcerpt(input.body) }
          : {}),
        ...(input.tags !== undefined ? { tags: input.tags } : {}),
        ...(input.acceptedReplyId !== undefined ? { acceptedReplyId: input.acceptedReplyId } : {}),
        ...(input.ideaStatus !== undefined ? { ideaStatus: input.ideaStatus } : {}),
        ...(input.releasedComponentSlug !== undefined
          ? { releasedComponentSlug: input.releasedComponentSlug }
          : {}),
        ...(input.isLocked !== undefined ? { isLocked: input.isLocked } : {}),
        ...(input.isPinned !== undefined ? { isPinned: input.isPinned } : {}),
        updatedAt: now,
      })
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))

    if (input.acceptedReplyId) {
      await createNotification(tx, {
        type: 'reply_accepted',
        userId: acceptedAuthorId,
        actorId: actor.userId,
        threadId,
        replyId: input.acceptedReplyId,
        createdAt: now,
      })
    }
  })

  const loaded = await getForumThreadById(db, threadId)
  if (!loaded) return { ok: false, code: 'NOT_FOUND' }
  return { ok: true, thread: loaded.detail }
}

/** Soft-deletes a thread (`isDeleted = true`); preserves body in DB, returns 404 on subsequent reads. */
export async function softDeleteForumThread(
  db: DatabaseHandle,
  actor: { userId: string; role: 'user' | 'seller' | 'admin' },
  threadId: string,
  now: Date,
): Promise<'deleted' | 'not_found' | 'forbidden'> {
  const [existing] = await db.db
    .select({ id: forumThreads.id, authorId: forumThreads.authorId })
    .from(forumThreads)
    .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
    .limit(1)
  if (!existing) return 'not_found'
  if (actor.role !== 'admin' && existing.authorId !== actor.userId) return 'forbidden'

  await db.db
    .update(forumThreads)
    .set({ isDeleted: true, updatedAt: now })
    .where(eq(forumThreads.id, threadId))
  return 'deleted'
}

export type CreateReplyResult =
  | { ok: true; reply: ForumReply }
  | {
      ok: false
      code:
        | 'THREAD_NOT_FOUND'
        | 'THREAD_LOCKED'
        | 'PARENT_NOT_FOUND'
        | 'PARENT_DELETED'
        | 'MAX_DEPTH_EXCEEDED'
    }

/** Creates a reply inside a transaction, computing `depth` server-side and enforcing `depth <= 4`. */
export async function createForumReply(
  db: DatabaseHandle,
  actor: { userId: string },
  threadId: string,
  input: CreateReplyRequest,
  now: Date,
): Promise<CreateReplyResult> {
  return db.db.transaction(async (tx) => {
    const [thread] = await tx
      .select({
        id: forumThreads.id,
        authorId: forumThreads.authorId,
        isLocked: forumThreads.isLocked,
        isDeleted: forumThreads.isDeleted,
      })
      .from(forumThreads)
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
      .limit(1)
    if (!thread) return { ok: false, code: 'THREAD_NOT_FOUND' }
    if (thread.isLocked) return { ok: false, code: 'THREAD_LOCKED' }

    let depth = 0
    const parentReplyId = input.parentReplyId ?? null
    if (parentReplyId) {
      const [parent] = await tx
        .select({
          id: forumReplies.id,
          depth: forumReplies.depth,
          isDeleted: forumReplies.isDeleted,
        })
        .from(forumReplies)
        .where(and(eq(forumReplies.id, parentReplyId), eq(forumReplies.threadId, threadId)))
        .limit(1)
      if (!parent) return { ok: false, code: 'PARENT_NOT_FOUND' }
      if (parent.isDeleted) return { ok: false, code: 'PARENT_DELETED' }
      depth = parent.depth + 1
      if (depth > FORUM_LIMITS.maxReplyDepth) {
        return { ok: false, code: 'MAX_DEPTH_EXCEEDED' }
      }
    }

    const [inserted] = await tx
      .insert(forumReplies)
      .values({
        threadId,
        parentReplyId,
        authorId: actor.userId,
        body: input.body,
        depth,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
    if (!inserted) throw new Error('Failed to create forum reply')

    await createNotification(tx, {
      type: 'thread_reply',
      userId: thread.authorId,
      actorId: actor.userId,
      threadId,
      replyId: inserted.id,
      createdAt: now,
    })

    await tx
      .update(forumThreads)
      .set({
        replyCount: sql`${forumThreads.replyCount} + 1`,
        lastActivityAt: now,
        updatedAt: now,
      })
      .where(eq(forumThreads.id, threadId))

    const [author] = await tx
      .select({ id: users.id, name: users.name, image: users.image, role: users.role })
      .from(users)
      .where(eq(users.id, actor.userId))
      .limit(1)

    return {
      ok: true,
      reply: mapReply({
        ...inserted,
        authorId: author?.id ?? null,
        authorName: author?.name ?? null,
        authorImage: author?.image ?? null,
        authorRole: author?.role ?? null,
      }),
    }
  })
}

/**
 * Soft-deletes a reply as a tombstone (`isDeleted = true`, `body = ''`).
 * If this reply was the thread's `acceptedReplyId`, clears it in the same transaction.
 */
export async function softDeleteForumReply(
  db: DatabaseHandle,
  actor: { userId: string; role: 'user' | 'seller' | 'admin' },
  threadId: string,
  replyId: string,
  now: Date,
): Promise<'deleted' | 'not_found' | 'forbidden'> {
  return db.db.transaction(async (tx) => {
    const [existing] = await tx
      .select({
        id: forumReplies.id,
        authorId: forumReplies.authorId,
        isDeleted: forumReplies.isDeleted,
      })
      .from(forumReplies)
      .where(and(eq(forumReplies.id, replyId), eq(forumReplies.threadId, threadId)))
      .limit(1)
    if (!existing || existing.isDeleted) return 'not_found'
    if (actor.role !== 'admin' && existing.authorId !== actor.userId) return 'forbidden'

    await tx
      .update(forumReplies)
      .set({ isDeleted: true, body: '', updatedAt: now })
      .where(and(eq(forumReplies.id, replyId), eq(forumReplies.threadId, threadId)))

    await tx
      .update(forumThreads)
      .set({ acceptedReplyId: null, updatedAt: now })
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.acceptedReplyId, replyId)))

    return 'deleted'
  })
}

/** Adds an idempotent upvote reaction for `userId` on a non-deleted thread. */
/** Threads this user has liked, newest like first. */
export async function listLikedThreadIds(db: DatabaseHandle, userId: string): Promise<string[]> {
  const rows = await db.db
    .select({ threadId: forumReactions.threadId })
    .from(forumReactions)
    .where(eq(forumReactions.userId, userId))
    .orderBy(desc(forumReactions.createdAt))
    .limit(MAX_LIKED_THREADS)
  return rows.map((row) => row.threadId)
}

export async function addThreadReaction(
  db: DatabaseHandle,
  threadId: string,
  userId: string,
): Promise<{ threadId: string; upvoteCount: number; upvoted: true } | null> {
  return db.db.transaction(async (tx) => {
    const [thread] = await tx
      .select({ id: forumThreads.id, upvoteCount: forumThreads.upvoteCount })
      .from(forumThreads)
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
      .limit(1)
    if (!thread) return null

    const inserted = await tx
      .insert(forumReactions)
      .values({ threadId, userId })
      .onConflictDoNothing({ target: [forumReactions.threadId, forumReactions.userId] })
      .returning({ threadId: forumReactions.threadId })

    if (inserted.length > 0) {
      const [updated] = await tx
        .update(forumThreads)
        .set({ upvoteCount: sql`${forumThreads.upvoteCount} + 1` })
        .where(eq(forumThreads.id, threadId))
        .returning({ upvoteCount: forumThreads.upvoteCount })
      return {
        threadId,
        upvoteCount: updated?.upvoteCount ?? thread.upvoteCount + 1,
        upvoted: true,
      }
    }

    return { threadId, upvoteCount: thread.upvoteCount, upvoted: true }
  })
}

/** Removes an upvote reaction idempotently for `userId` on a non-deleted thread. */
export async function removeThreadReaction(
  db: DatabaseHandle,
  threadId: string,
  userId: string,
): Promise<{ threadId: string; upvoteCount: number; upvoted: false } | null> {
  return db.db.transaction(async (tx) => {
    const [thread] = await tx
      .select({ id: forumThreads.id, upvoteCount: forumThreads.upvoteCount })
      .from(forumThreads)
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
      .limit(1)
    if (!thread) return null

    const deleted = await tx
      .delete(forumReactions)
      .where(and(eq(forumReactions.threadId, threadId), eq(forumReactions.userId, userId)))
      .returning({ threadId: forumReactions.threadId })

    if (deleted.length > 0) {
      const [updated] = await tx
        .update(forumThreads)
        .set({ upvoteCount: sql`GREATEST(0, ${forumThreads.upvoteCount} - 1)` })
        .where(eq(forumThreads.id, threadId))
        .returning({ upvoteCount: forumThreads.upvoteCount })
      return {
        threadId,
        upvoteCount: updated?.upvoteCount ?? Math.max(0, thread.upvoteCount - 1),
        upvoted: false,
      }
    }

    return { threadId, upvoteCount: thread.upvoteCount, upvoted: false }
  })
}
