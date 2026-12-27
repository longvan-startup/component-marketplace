/**
 * contracts/notifications.ts — in-app community notifications (#504).
 */

import { z } from 'zod'
import { pageNumberSchema, pageSizeNumberSchema } from './common'
import { FORUM_LIMITS, publicAuthorSchema } from './community'

/**
 * `thread_reply`: someone replied on your thread.
 * `reply_accepted`: your reply was chosen as the accepted answer.
 */
export const notificationTypeSchema = z.enum(['thread_reply', 'reply_accepted'])

export const notificationSchema = z.object({
  id: z.uuid(),
  type: notificationTypeSchema,
  threadId: z.uuid(),
  threadTitle: z.string().min(1).max(FORUM_LIMITS.maxThreadTitleLength),
  replyId: z.uuid(),
  /** `null` once the person who triggered it deleted their account. */
  actor: publicAuthorSchema.nullable(),
  /** `null` while unread. */
  readAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
})

export const notificationListQuerySchema = z.object({
  page: pageNumberSchema.optional().default(1),
  pageSize: pageSizeNumberSchema.optional().default(12),
})

/** `GET /me/notifications` — newest first; `unreadCount` covers every page. */
export const notificationListResponseSchema = z.object({
  items: z.array(notificationSchema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  unreadCount: z.number().int().nonnegative(),
})

/** `POST /me/notifications/read` — exactly one of `{ id }` or `{ all: true }`. */
export const markNotificationsReadRequestSchema = z.union([
  z.strictObject({ id: z.uuid() }),
  z.strictObject({ all: z.literal(true) }),
])

export const markNotificationsReadResponseSchema = z.object({
  unreadCount: z.number().int().nonnegative(),
})

export type NotificationType = z.infer<typeof notificationTypeSchema>
export type CommunityNotification = z.infer<typeof notificationSchema>
export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>
export type NotificationListResponse = z.infer<typeof notificationListResponseSchema>
export type MarkNotificationsReadRequest = z.infer<typeof markNotificationsReadRequestSchema>
export type MarkNotificationsReadResponse = z.infer<typeof markNotificationsReadResponseSchema>
