import { type DatabaseHandle, schema } from '@marketplace/db'
import type { NotificationListQuery } from '@marketplace/shared'
import { and, count, desc, eq, isNull, sql } from 'drizzle-orm'

const { forumReplies, forumThreads, userNotifications, users } = schema

type Transaction = Parameters<Parameters<DatabaseHandle['db']['transaction']>[0]>[0]
type NewNotification = Omit<schema.NewUserNotification, 'id' | 'readAt' | 'userId'> & {
  /** `null` when the recipient deleted their account. */
  userId: string | null
}

/**
 * Records a notification in the caller's transaction. Does nothing when there is
 * no recipient, when people act on their own content, or when the event was
 * already recorded (an accepted answer can be toggled off and on).
 */
export async function createNotification(
  tx: Transaction,
  { userId, ...event }: NewNotification,
): Promise<void> {
  if (!userId || userId === event.actorId) return
  await tx
    .insert(userNotifications)
    .values({ ...event, userId })
    .onConflictDoNothing()
}

/** Own notifications whose thread and reply are not soft-deleted. */
function visibleTo(userId: string) {
  return and(
    eq(userNotifications.userId, userId),
    eq(forumThreads.isDeleted, false),
    eq(forumReplies.isDeleted, false),
  )
}

export async function countNotifications(
  db: DatabaseHandle,
  userId: string,
): Promise<{ total: number; unreadCount: number }> {
  const [row] = await db.db
    .select({
      total: count(),
      unreadCount: sql`count(*) filter (where ${isNull(userNotifications.readAt)})`.mapWith(Number),
    })
    .from(userNotifications)
    .innerJoin(forumThreads, eq(forumThreads.id, userNotifications.threadId))
    .innerJoin(forumReplies, eq(forumReplies.id, userNotifications.replyId))
    .where(visibleTo(userId))
  return row ?? { total: 0, unreadCount: 0 }
}

export async function listNotifications(
  db: DatabaseHandle,
  userId: string,
  { page, pageSize }: NotificationListQuery,
) {
  return db.db
    .select({
      notification: userNotifications,
      threadTitle: forumThreads.title,
      actor: { id: users.id, name: users.name, image: users.image, role: users.role },
    })
    .from(userNotifications)
    .innerJoin(forumThreads, eq(forumThreads.id, userNotifications.threadId))
    .innerJoin(forumReplies, eq(forumReplies.id, userNotifications.replyId))
    .leftJoin(users, eq(users.id, userNotifications.actorId))
    .where(visibleTo(userId))
    .orderBy(desc(userNotifications.createdAt), desc(userNotifications.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize)
}

/** Keeps the first `readAt`. Returns false when `userId` has no such notification. */
export async function markNotificationRead(
  db: DatabaseHandle,
  userId: string,
  id: string,
  now: Date,
): Promise<boolean> {
  const rows = await db.db
    .update(userNotifications)
    .set({ readAt: sql`coalesce(${userNotifications.readAt}, ${now.toISOString()}::timestamptz)` })
    .where(and(eq(userNotifications.id, id), eq(userNotifications.userId, userId)))
    .returning({ id: userNotifications.id })
  return rows.length > 0
}

export async function markAllNotificationsRead(
  db: DatabaseHandle,
  userId: string,
  now: Date,
): Promise<void> {
  await db.db
    .update(userNotifications)
    .set({ readAt: now })
    .where(and(eq(userNotifications.userId, userId), isNull(userNotifications.readAt)))
}
