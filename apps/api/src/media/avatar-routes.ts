import { randomUUID } from 'node:crypto'
import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  AVATAR_MAX_BYTES,
  AVATAR_TYPES,
  type AvatarType,
  avatarResponseSchema,
} from '@marketplace/shared'
import { eq } from 'drizzle-orm'
import express, { type Request, type RequestHandler, type Router } from 'express'
import { ApiHttpError } from '../errors'
import { sniffImageType } from './image-type'
import { type MediaStore, mediaKey, mediaUrl } from './media-store'

const EXTENSIONS: Record<AvatarType, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}
const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
const AVATAR_KEY = new RegExp(`^avatars/${UUID}/${UUID}\\.(webp|jpg|png)$`)
/* A new photo gets a new link, so a copy never goes stale. One day only, so that a
   removed photo also leaves the caches soon. */
const CACHE_CONTROL = 'public, max-age=86400, immutable'

export interface AvatarRoutesDeps {
  authGuard: RequestHandler[]
  /** runs after the guard, so it counts per user */
  uploadLimiter: RequestHandler
  requireDb: () => DatabaseHandle
  store: MediaStore | undefined
}

function sessionUserId(req: Request): string {
  if (!req.authSession) {
    throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
  }
  return req.authSession.user.id
}

/** Registers `POST` and `DELETE /me/avatar`, and `GET /media/avatars/...` (issue #378). */
export function registerAvatarRoutes(apiRouter: Router, deps: AvatarRoutesDeps): void {
  const { authGuard, uploadLimiter, requireDb, store } = deps

  /** Sets the photo of a user and gives back the one it replaces. */
  const swapImage = async (userId: string, image: string | null): Promise<string | null> =>
    requireDb().db.transaction(async (tx) => {
      const [before] = await tx
        .select({ image: schema.users.image })
        .from(schema.users)
        .where(eq(schema.users.id, userId))
        .for('update')
      if (!before) throw new ApiHttpError(404, 'NOT_FOUND', 'User not found')
      await tx.update(schema.users).set({ image }).where(eq(schema.users.id, userId))
      return before.image
    })

  /** Only files of this user: `image` also takes any https link through update-user. */
  const dropFile = async (userId: string, url: string | null): Promise<void> => {
    const key = store ? mediaKey(store, url) : null
    if (!store || !key?.startsWith(`avatars/${userId}/`) || !AVATAR_KEY.test(key)) return
    try {
      await store.storage.deleteObject(store.bucket, key)
    } catch {
      console.error('[api] could not delete a replaced avatar (details suppressed)')
    }
  }

  apiRouter.post(
    '/me/avatar',
    ...authGuard,
    uploadLimiter,
    (_req, _res, next) => {
      if (!store) {
        throw new ApiHttpError(503, 'AVATAR_UPLOAD_UNAVAILABLE', 'Photo upload is not configured')
      }
      next()
    },
    express.raw({ type: [...AVATAR_TYPES], limit: AVATAR_MAX_BYTES }),
    async (req, res) => {
      const userId = sessionUserId(req)
      const type = Buffer.isBuffer(req.body) ? sniffImageType(req.body) : null
      if (!store || !type) {
        throw new ApiHttpError(415, 'UNSUPPORTED_IMAGE', 'Send a WebP, JPEG or PNG image')
      }
      const key = `avatars/${userId}/${randomUUID()}.${EXTENSIONS[type]}`
      const image = mediaUrl(store, key)
      await store.storage.putObject(store.bucket, key, req.body, {
        contentType: type,
        cacheControl: CACHE_CONTROL,
      })
      let replaced: string | null
      try {
        replaced = await swapImage(userId, image)
      } catch (error) {
        await dropFile(userId, image)
        throw error
      }
      await dropFile(userId, replaced)
      res.status(200).json(avatarResponseSchema.parse({ image }))
    },
  )

  apiRouter.delete('/me/avatar', ...authGuard, async (req, res) => {
    const userId = sessionUserId(req)
    await dropFile(userId, await swapImage(userId, null))
    res.status(200).json(avatarResponseSchema.parse({ image: null }))
  })

  apiRouter.get('/media/avatars/:userId/:file', async (req, res) => {
    const key = `avatars/${req.params.userId}/${req.params.file}`
    const extension = AVATAR_KEY.exec(key)?.[1]
    const type = AVATAR_TYPES.find((item) => EXTENSIONS[item] === extension)
    const bytes = store && type ? await store.storage.getObject(store.bucket, key) : null
    if (!bytes || !type) throw new ApiHttpError(404, 'NOT_FOUND', 'Photo not found')
    res.setHeader('Content-Type', type)
    res.setHeader('Cache-Control', CACHE_CONTROL)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.status(200).end(bytes)
  })
}
