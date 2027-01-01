import type { DatabaseHandle } from '@marketplace/db'
import {
  chatChannelListResponseSchema,
  chatMessageListQuerySchema,
  chatMessageListResponseSchema,
  chatReadStateResponseSchema,
  createChatMessageSchema,
  markChatReadSchema,
} from '@marketplace/shared'
import { fromNodeHeaders } from 'better-auth/node'
import express from 'express'
import { z } from 'zod'
import type { MarketplaceAuth } from '../auth/config'
import type { CommunityMedia } from '../community/attachments'
import { ApiHttpError } from '../errors'
import { createRateLimiter } from '../rate-limit'
import type { ChatHub } from './hub'
import {
  createChatMessage,
  listChatChannels,
  listChatMessages,
  markChatChannelRead,
  softDeleteChatMessage,
} from './queries'

const ONE_MINUTE_MS = 60 * 1000
const uuidSchema = z.uuid()

export interface ChatRouterOptions {
  requireDb: () => DatabaseHandle
  media: CommunityMedia
  auth?: MarketplaceAuth | undefined
  authGuard: express.RequestHandler[]
  hub: ChatHub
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

function validationError(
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

/** Creates the `/chat` Express router (Live Chat REST endpoints, issue #430 Slice 3). */
export function createChatRouter(options: ChatRouterOptions): express.Router {
  const router = express.Router()
  const { requireDb, media, auth, authGuard, hub, now, enableRateLimit } = options

  const messageCreateLimiter: express.RequestHandler = enableRateLimit
    ? createRateLimiter({
        now: () => now().getTime(),
        rules: {
          default: { bucket: 'chat-message-create', windowMs: ONE_MINUTE_MS, maxRequests: 30 },
        },
      })
    : (_req, _res, next) => next()

  router.get('/channels', async (req, res) => {
    let userId: string | undefined
    if (auth) {
      const session = await auth.api
        .getSession({ headers: fromNodeHeaders(req.headers) })
        .catch(() => null)
      userId = session?.user.id
    }
    const items = await listChatChannels(requireDb(), {
      userId,
      getOnlineCount: (channelId) => hub.onlineCount(channelId),
    })
    res.status(200).json(chatChannelListResponseSchema.parse({ items }))
  })

  router.get('/channels/:id/messages', async (req, res) => {
    const channelId = parseUuidParam(req.params.id, 'Channel')
    const parsed = chatMessageListQuerySchema.safeParse(req.query)
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_QUERY')

    const result = await listChatMessages(requireDb(), media, channelId, parsed.data)
    if (!result) throw new ApiHttpError(404, 'NOT_FOUND', 'Channel not found')
    res.status(200).json(chatMessageListResponseSchema.parse(result))
  })

  router.post('/channels/:id/messages', ...authGuard, messageCreateLimiter, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const channelId = parseUuidParam(req.params.id, 'Channel')
    const parsed = createChatMessageSchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')

    const result = await createChatMessage(
      requireDb(),
      media,
      { userId: session.user.id },
      channelId,
      parsed.data,
      now(),
    )
    if (!result.ok) {
      if (result.code === 'LINKED_THREAD_NOT_FOUND') {
        throw new ApiHttpError(422, 'LINKED_THREAD_NOT_FOUND', 'Linked thread does not exist')
      }
      throw new ApiHttpError(404, 'NOT_FOUND', 'Channel not found')
    }

    const [message = result.message] = await media.attach(requireDb(), 'messageId', [
      result.message,
    ])
    if (!result.deduplicated) {
      hub.broadcast(channelId, {
        type: 'message.created',
        channelId,
        message,
      })
    }
    res.status(result.deduplicated ? 200 : 201).json({ message })
  })

  router.delete('/messages/:id', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const messageId = parseUuidParam(req.params.id, 'Message')

    const result = await softDeleteChatMessage(
      requireDb(),
      { userId: session.user.id, role: session.user.role ?? 'user' },
      messageId,
    )
    if (!result.ok) {
      if (result.code === 'FORBIDDEN') {
        throw new ApiHttpError(403, 'FORBIDDEN', 'Not allowed to delete this message')
      }
      throw new ApiHttpError(404, 'NOT_FOUND', 'Message not found')
    }

    await media.removeFrom(requireDb(), 'messageId', messageId)
    hub.broadcast(result.channelId, {
      type: 'message.deleted',
      channelId: result.channelId,
      messageId: result.messageId,
      seq: result.seq,
    })
    res.status(204).end()
  })

  router.post('/channels/:id/read', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const channelId = parseUuidParam(req.params.id, 'Channel')
    const parsed = markChatReadSchema.safeParse(req.body ?? {})
    if (!parsed.success) throw validationError(parsed.error, 'VALIDATION_BODY')

    const updated = await markChatChannelRead(
      requireDb(),
      session.user.id,
      channelId,
      parsed.data.lastReadSeq,
      now(),
    )
    if (!updated) throw new ApiHttpError(404, 'NOT_FOUND', 'Channel not found')
    res.status(200).json(chatReadStateResponseSchema.parse(updated))
  })

  return router
}
