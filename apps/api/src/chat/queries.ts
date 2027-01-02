import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  type ChatChannel,
  type ChatMessage,
  type ChatMessageListQuery,
  type CreateChatMessageRequest,
  can,
  type UserRole,
} from '@marketplace/shared'
import { and, asc, desc, eq, gt, lt, sql } from 'drizzle-orm'
import type { CommunityMedia } from '../community/attachments'
import { type AuthorRow, mapPublicAuthor } from '../community/queries'

const { chatChannels, chatMessages, chatReadStates, forumThreads, users } = schema

function mapChatMessage(row: {
  id: string
  channelId: string
  seq: bigint
  authorId: string | null
  authorName: string | null
  authorImage: string | null
  authorRole: UserRole | null
  body: string
  clientMessageId: string | null
  linkedThreadId: string | null
  linkedComponentSlug: string | null
  isDeleted: boolean
  createdAt: Date
}): ChatMessage {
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
    channelId: row.channelId,
    seq: row.seq.toString(),
    author: mapPublicAuthor(author),
    body: row.isDeleted ? '' : row.body,
    ...(row.clientMessageId !== null ? { clientMessageId: row.clientMessageId } : {}),
    linkedThreadId: row.linkedThreadId,
    linkedComponentSlug: row.linkedComponentSlug,
    createdAt: row.createdAt.toISOString(),
    isDeleted: row.isDeleted,
  }
}

/** Checks whether an active chat channel exists by UUID. */
export async function activeChannelExists(db: DatabaseHandle, channelId: string): Promise<boolean> {
  const [row] = await db.db
    .select({ id: chatChannels.id })
    .from(chatChannels)
    .where(and(eq(chatChannels.id, channelId), eq(chatChannels.isActive, true)))
    .limit(1)
  return Boolean(row)
}

/** Lists active chat channels with live `onlineCount` and optional per-user `unreadCount`. */
export async function listChatChannels(
  db: DatabaseHandle,
  options: { userId?: string; getOnlineCount: (channelId: string) => number },
): Promise<ChatChannel[]> {
  const channels = await db.db
    .select()
    .from(chatChannels)
    .where(eq(chatChannels.isActive, true))
    .orderBy(asc(chatChannels.sortOrder), asc(chatChannels.slug))

  const readMap = new Map<string, bigint>()
  if (options.userId) {
    const states = await db.db
      .select({
        channelId: chatReadStates.channelId,
        lastReadSeq: chatReadStates.lastReadSeq,
      })
      .from(chatReadStates)
      .where(eq(chatReadStates.userId, options.userId))
    for (const state of states) {
      readMap.set(state.channelId, state.lastReadSeq)
    }
  }

  return channels.map((channel) => {
    const lastRead = readMap.get(channel.id) ?? 0n
    const unread = channel.lastSeq > lastRead ? Number(channel.lastSeq - lastRead) : 0
    return {
      id: channel.id,
      slug: channel.slug as ChatChannel['slug'],
      displayName: channel.displayName,
      description: channel.description,
      sortOrder: channel.sortOrder,
      isActive: channel.isActive,
      onlineCount: options.getOnlineCount(channel.id),
      ...(options.userId ? { unreadCount: unread } : {}),
    }
  })
}

/** Lists messages for an active channel ordered by ascending numeric `seq`. */
export async function listChatMessages(
  db: DatabaseHandle,
  media: CommunityMedia,
  channelId: string,
  query: ChatMessageListQuery,
): Promise<{ items: ChatMessage[]; hasMore: boolean } | null> {
  if (!(await activeChannelExists(db, channelId))) return null

  const limit = query.limit
  const fetchLimit = limit + 1

  if (query.afterSeq !== undefined) {
    const afterSeq = BigInt(query.afterSeq)
    const rows = await db.db
      .select({
        id: chatMessages.id,
        channelId: chatMessages.channelId,
        seq: chatMessages.seq,
        authorId: users.id,
        authorName: users.name,
        authorImage: users.image,
        authorRole: users.role,
        body: chatMessages.body,
        clientMessageId: chatMessages.clientMessageId,
        linkedThreadId: chatMessages.linkedThreadId,
        linkedComponentSlug: chatMessages.linkedComponentSlug,
        isDeleted: chatMessages.isDeleted,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .leftJoin(users, eq(chatMessages.authorId, users.id))
      .where(and(eq(chatMessages.channelId, channelId), gt(chatMessages.seq, afterSeq)))
      .orderBy(asc(chatMessages.seq))
      .limit(fetchLimit)

    const hasMore = rows.length > limit
    return {
      hasMore,
      items: await media.attach(db, 'messageId', rows.slice(0, limit).map(mapChatMessage)),
    }
  }

  const conditions = [eq(chatMessages.channelId, channelId)]
  if (query.beforeSeq !== undefined) {
    conditions.push(lt(chatMessages.seq, BigInt(query.beforeSeq)))
  }

  const rows = await db.db
    .select({
      id: chatMessages.id,
      channelId: chatMessages.channelId,
      seq: chatMessages.seq,
      authorId: users.id,
      authorName: users.name,
      authorImage: users.image,
      authorRole: users.role,
      body: chatMessages.body,
      clientMessageId: chatMessages.clientMessageId,
      linkedThreadId: chatMessages.linkedThreadId,
      linkedComponentSlug: chatMessages.linkedComponentSlug,
      isDeleted: chatMessages.isDeleted,
      createdAt: chatMessages.createdAt,
    })
    .from(chatMessages)
    .leftJoin(users, eq(chatMessages.authorId, users.id))
    .where(and(...conditions))
    .orderBy(desc(chatMessages.seq))
    .limit(fetchLimit)

  const hasMore = rows.length > limit
  const pageRows = rows.slice(0, limit).reverse()
  return {
    hasMore,
    items: await media.attach(db, 'messageId', pageRows.map(mapChatMessage)),
  }
}

export type CreateChatMessageResult =
  | { ok: true; message: ChatMessage; deduplicated: boolean }
  | { ok: false; code: 'CHANNEL_NOT_FOUND' | 'LINKED_THREAD_NOT_FOUND' }

/**
 * Inserts a new chat message inside a single transaction using atomic
 * `UPDATE chat_channels SET last_seq = last_seq + 1 RETURNING last_seq`.
 * If `clientMessageId` already exists for `(channelId, authorId)`, returns the
 * existing message without incrementing `last_seq`.
 */
export async function createChatMessage(
  db: DatabaseHandle,
  media: CommunityMedia,
  actor: { userId: string },
  channelId: string,
  input: CreateChatMessageRequest,
  now: Date,
): Promise<CreateChatMessageResult> {
  return db.db.transaction(async (tx) => {
    if (input.clientMessageId) {
      const [existing] = await tx
        .select({
          id: chatMessages.id,
          channelId: chatMessages.channelId,
          seq: chatMessages.seq,
          authorId: users.id,
          authorName: users.name,
          authorImage: users.image,
          authorRole: users.role,
          body: chatMessages.body,
          clientMessageId: chatMessages.clientMessageId,
          linkedThreadId: chatMessages.linkedThreadId,
          linkedComponentSlug: chatMessages.linkedComponentSlug,
          isDeleted: chatMessages.isDeleted,
          createdAt: chatMessages.createdAt,
        })
        .from(chatMessages)
        .leftJoin(users, eq(chatMessages.authorId, users.id))
        .where(
          and(
            eq(chatMessages.channelId, channelId),
            eq(chatMessages.authorId, actor.userId),
            eq(chatMessages.clientMessageId, input.clientMessageId),
          ),
        )
        .limit(1)
      if (existing) {
        return { ok: true, message: mapChatMessage(existing), deduplicated: true }
      }
    }

    if (input.linkedThreadId) {
      const [thread] = await tx
        .select({ id: forumThreads.id })
        .from(forumThreads)
        .where(and(eq(forumThreads.id, input.linkedThreadId), eq(forumThreads.isDeleted, false)))
        .limit(1)
      if (!thread) return { ok: false, code: 'LINKED_THREAD_NOT_FOUND' }
    }

    const [channel] = await tx
      .update(chatChannels)
      .set({ lastSeq: sql`${chatChannels.lastSeq} + 1` })
      .where(and(eq(chatChannels.id, channelId), eq(chatChannels.isActive, true)))
      .returning({ lastSeq: chatChannels.lastSeq })

    if (!channel) return { ok: false, code: 'CHANNEL_NOT_FOUND' }

    const [inserted] = await tx
      .insert(chatMessages)
      .values({
        channelId,
        seq: channel.lastSeq,
        authorId: actor.userId,
        body: input.body,
        clientMessageId: input.clientMessageId ?? null,
        linkedThreadId: input.linkedThreadId ?? null,
        linkedComponentSlug: input.linkedComponentSlug ?? null,
        isDeleted: false,
        createdAt: now,
      })
      .returning()

    if (!inserted) throw new Error('Failed to insert chat message')
    await media.claim(tx, input.attachmentIds, actor.userId, 'messageId', inserted.id)

    const [author] = await tx
      .select({ id: users.id, name: users.name, image: users.image, role: users.role })
      .from(users)
      .where(eq(users.id, actor.userId))
      .limit(1)

    return {
      ok: true,
      deduplicated: false,
      message: mapChatMessage({
        ...inserted,
        authorId: author?.id ?? null,
        authorName: author?.name ?? null,
        authorImage: author?.image ?? null,
        authorRole: author?.role ?? null,
      }),
    }
  })
}

export type DeleteChatMessageResult =
  | { ok: true; channelId: string; messageId: string; seq: string }
  | { ok: false; code: 'NOT_FOUND' | 'FORBIDDEN' }

/** Soft-deletes a chat message as a tombstone (`isDeleted = true`, `body = ''`). */
export async function softDeleteChatMessage(
  db: DatabaseHandle,
  actor: { userId: string; role: UserRole },
  messageId: string,
): Promise<DeleteChatMessageResult> {
  const [existing] = await db.db
    .select({
      id: chatMessages.id,
      channelId: chatMessages.channelId,
      seq: chatMessages.seq,
      authorId: chatMessages.authorId,
      isDeleted: chatMessages.isDeleted,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, messageId))
    .limit(1)

  if (!existing || existing.isDeleted) return { ok: false, code: 'NOT_FOUND' }
  if (!can(actor.role, 'community.moderate') && existing.authorId !== actor.userId) {
    return { ok: false, code: 'FORBIDDEN' }
  }

  await db.db
    .update(chatMessages)
    .set({ isDeleted: true, body: '' })
    .where(eq(chatMessages.id, messageId))

  return {
    ok: true,
    channelId: existing.channelId,
    messageId: existing.id,
    seq: existing.seq.toString(),
  }
}

/** Monotonically advances a user's `last_read_seq`, capped at the channel's `last_seq`. */
export async function markChatChannelRead(
  db: DatabaseHandle,
  userId: string,
  channelId: string,
  rawLastReadSeq: string,
  now: Date,
): Promise<{ channelId: string; lastReadSeq: string } | null> {
  const [channel] = await db.db
    .select({ id: chatChannels.id, lastSeq: chatChannels.lastSeq })
    .from(chatChannels)
    .where(and(eq(chatChannels.id, channelId), eq(chatChannels.isActive, true)))
    .limit(1)
  if (!channel) return null

  const requested = BigInt(rawLastReadSeq)
  const capped = requested > channel.lastSeq ? channel.lastSeq : requested

  const [row] = await db.db
    .insert(chatReadStates)
    .values({
      channelId,
      userId,
      lastReadSeq: capped,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [chatReadStates.channelId, chatReadStates.userId],
      set: {
        lastReadSeq: sql`GREATEST(${chatReadStates.lastReadSeq}, ${capped})`,
        updatedAt: now,
      },
    })
    .returning({ lastReadSeq: chatReadStates.lastReadSeq })

  return {
    channelId,
    lastReadSeq: (row?.lastReadSeq ?? capped).toString(),
  }
}
