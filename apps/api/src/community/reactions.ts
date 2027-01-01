/** What people answered a post with. Everyone has one reaction per post and can change it. */
import { type DatabaseHandle, schema } from '@marketplace/db'
import type { ReactionCounts, ReactionKind, ThreadReactionResponse } from '@marketplace/shared'
import { and, desc, eq, inArray, sql } from 'drizzle-orm'

const { forumReactions, forumThreads } = schema

/** Reactions older than this many no longer show as yours. */
const MAX_OWN_REACTIONS = 1000

/** Counts per kind for each post, in one query. */
export async function countReactions(
  { db }: Pick<DatabaseHandle, 'db'>,
  threadIds: readonly string[],
): Promise<Map<string, ReactionCounts>> {
  const counts = new Map<string, ReactionCounts>()
  if (threadIds.length === 0) return counts
  const rows = await db
    .select({
      threadId: forumReactions.threadId,
      kind: forumReactions.kind,
      total: sql<number>`count(*)::int`,
    })
    .from(forumReactions)
    .where(inArray(forumReactions.threadId, [...threadIds]))
    .groupBy(forumReactions.threadId, forumReactions.kind)
  for (const { threadId, kind, total } of rows) {
    counts.set(threadId, { ...counts.get(threadId), [kind]: total })
  }
  return counts
}

/** The signed-in person's reactions, newest first. */
export async function listOwnReactions(
  { db }: DatabaseHandle,
  userId: string,
): Promise<{ threadId: string; kind: ReactionKind }[]> {
  return db
    .select({ threadId: forumReactions.threadId, kind: forumReactions.kind })
    .from(forumReactions)
    .where(eq(forumReactions.userId, userId))
    .orderBy(desc(forumReactions.createdAt))
    .limit(MAX_OWN_REACTIONS)
}

/** Sets, changes or (with null) takes back a reaction. Null when the post is gone. */
export async function setReaction(
  handle: DatabaseHandle,
  threadId: string,
  userId: string,
  kind: ReactionKind | null,
): Promise<ThreadReactionResponse | null> {
  const upvoteCount = await handle.db.transaction(async (tx) => {
    /* the lock keeps the total right when two people react at once */
    const [thread] = await tx
      .select({ total: forumThreads.upvoteCount })
      .from(forumThreads)
      .where(and(eq(forumThreads.id, threadId), eq(forumThreads.isDeleted, false)))
      .for('update')
    if (!thread) return null

    const mine = and(eq(forumReactions.threadId, threadId), eq(forumReactions.userId, userId))
    const before = await tx.delete(forumReactions).where(mine).returning()
    if (kind) {
      const createdAt = before[0]?.createdAt
      await tx.insert(forumReactions).values({ threadId, userId, kind, createdAt })
    }
    const change = (kind ? 1 : 0) - before.length
    if (change === 0) return thread.total
    const total = Math.max(0, thread.total + change)
    await tx.update(forumThreads).set({ upvoteCount: total }).where(eq(forumThreads.id, threadId))
    return total
  })
  if (upvoteCount === null) return null
  const reactionCounts = (await countReactions(handle, [threadId])).get(threadId) ?? {}
  return { threadId, upvoteCount, upvoted: kind !== null, reaction: kind, reactionCounts }
}
