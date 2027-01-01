import type { DatabaseHandle } from '@marketplace/db'
import {
  COMMUNITY_IMAGE_TYPES,
  COMMUNITY_MEDIA_LIMITS,
  uploadAttachmentResponseSchema,
} from '@marketplace/shared'
import express, { type RequestHandler, type Router } from 'express'
import { ApiHttpError } from '../errors'
import { readImageSize } from '../media/image-size'
import { sniffImageType } from '../media/image-type'
import { type CommunityMedia, IMAGE_CACHE_CONTROL, imageTypeOfKey } from './attachments'

export interface CommunityMediaRoutesDeps {
  authGuard: RequestHandler[]
  /** runs after the guard, so it counts per user */
  uploadLimiter: RequestHandler
  requireDb: () => DatabaseHandle
  media: CommunityMedia
  now: () => Date
}

/** Registers `POST /community/media` and `GET /media/community/...` (issue #439). */
export function registerCommunityMediaRoutes(
  apiRouter: Router,
  { authGuard, uploadLimiter, requireDb, media, now }: CommunityMediaRoutesDeps,
): void {
  const { store } = media

  apiRouter.post(
    '/community/media',
    ...authGuard,
    uploadLimiter,
    (_req, _res, next) => {
      if (!store) {
        throw new ApiHttpError(503, 'MEDIA_UPLOAD_UNAVAILABLE', 'Photo upload is not configured')
      }
      next()
    },
    express.raw({ type: [...COMMUNITY_IMAGE_TYPES], limit: COMMUNITY_MEDIA_LIMITS.maxBytes }),
    async (req, res) => {
      const ownerId = req.authSession?.user.id
      if (!ownerId) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
      const bytes: Buffer | null = Buffer.isBuffer(req.body) ? req.body : null
      const type = bytes && sniffImageType(bytes)
      const size = bytes && type && readImageSize(bytes)
      if (!store || !bytes || !type || !size) {
        throw new ApiHttpError(415, 'UNSUPPORTED_IMAGE', 'Send a WebP, JPEG or PNG image')
      }
      if (Math.max(size.width, size.height) > COMMUNITY_MEDIA_LIMITS.maxSide) {
        throw new ApiHttpError(422, 'IMAGE_TOO_LARGE', 'The picture has too many pixels')
      }
      const attachment = await media.save(requireDb(), store, { ownerId, bytes, type, size }, now())
      res.status(201).json(uploadAttachmentResponseSchema.parse({ attachment }))
    },
  )

  apiRouter.get('/media/community/:file', async (req, res) => {
    const key = `community/${req.params.file}`
    const type = imageTypeOfKey(key)
    const bytes = store && type ? await store.storage.getObject(store.bucket, key) : null
    if (!bytes || !type) throw new ApiHttpError(404, 'NOT_FOUND', 'Photo not found')
    res.setHeader('Content-Type', type)
    res.setHeader('Cache-Control', IMAGE_CACHE_CONTROL)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.status(200).end(bytes)
  })
}
