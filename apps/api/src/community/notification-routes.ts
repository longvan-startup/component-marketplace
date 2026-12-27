import type { DatabaseHandle } from '@marketplace/db'
import {
  markNotificationsReadRequestSchema,
  markNotificationsReadResponseSchema,
  notificationListQuerySchema,
  notificationListResponseSchema,
} from '@marketplace/shared'
import type { RequestHandler, Router } from 'express'

import { ApiHttpError } from '../errors'
import {
  countNotifications,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications'
import { mapPublicAuthor } from './queries'
import { validationError } from './routes'

export interface NotificationRoutesDeps {
  authGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
  now: () => Date
}

/** Registers `/me/notifications` and `/me/notifications/read` (issue #504). */
export function registerNotificationRoutes(apiRouter: Router, deps: NotificationRoutesDeps): void {
  const { authGuard, requireDb, now } = deps

  apiRouter.get('/me/notifications', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const query = notificationListQuerySchema.safeParse(req.query)
    if (!query.success) throw validationError(query.error, 'VALIDATION_QUERY')

    const userId = session.user.id
    const [rows, counts] = await Promise.all([
      listNotifications(requireDb(), userId, query.data),
      countNotifications(requireDb(), userId),
    ])
    res.status(200).json(
      notificationListResponseSchema.parse({
        items: rows.map(({ notification, threadTitle, actor }) => ({
          ...notification,
          threadTitle,
          actor: mapPublicAuthor(actor),
          readAt: notification.readAt?.toISOString() ?? null,
          createdAt: notification.createdAt.toISOString(),
        })),
        ...query.data,
        ...counts,
      }),
    )
  })

  apiRouter.post('/me/notifications/read', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const body = markNotificationsReadRequestSchema.safeParse(req.body ?? {})
    if (!body.success) throw validationError(body.error, 'VALIDATION_BODY')

    const userId = session.user.id
    if ('id' in body.data) {
      const found = await markNotificationRead(requireDb(), userId, body.data.id, now())
      if (!found) throw new ApiHttpError(404, 'NOT_FOUND', 'Notification not found')
    } else {
      await markAllNotificationsRead(requireDb(), userId, now())
    }

    const { unreadCount } = await countNotifications(requireDb(), userId)
    res.status(200).json(markNotificationsReadResponseSchema.parse({ unreadCount }))
  })
}
