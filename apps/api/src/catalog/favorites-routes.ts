import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  catalogSlugSchema,
  favoriteMutationResponseSchema,
  favoriteSlugsResponseSchema,
} from '@marketplace/shared'
import { and, desc, eq } from 'drizzle-orm'
import type { RequestHandler, Router } from 'express'

import { ApiHttpError } from '../errors'

const { components, userFavoriteComponents } = schema

export interface FavoriteRoutesDeps {
  authGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
}

function parseComponentSlugParam(raw: unknown): string {
  const parsed = catalogSlugSchema.safeParse(raw)
  if (!parsed.success) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  return parsed.data
}

/** Registers `/me/favorites` and `/me/favorites/:slug` (issue #439 §3). */
export function registerFavoriteRoutes(apiRouter: Router, deps: FavoriteRoutesDeps): void {
  const { authGuard, requireDb } = deps

  apiRouter.get('/me/favorites', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const rows = await requireDb()
      .db.select({ slug: userFavoriteComponents.componentSlug })
      .from(userFavoriteComponents)
      .where(eq(userFavoriteComponents.userId, session.user.id))
      .orderBy(desc(userFavoriteComponents.createdAt))

    res.status(200).json(favoriteSlugsResponseSchema.parse({ slugs: rows.map((row) => row.slug) }))
  })

  apiRouter.put('/me/favorites/:slug', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const slug = parseComponentSlugParam(req.params.slug)
    const db = requireDb().db

    const existing = await db
      .select({ slug: components.slug })
      .from(components)
      .where(and(eq(components.slug, slug), eq(components.isPublished, true)))
      .limit(1)
    if (existing.length === 0) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }

    await db
      .insert(userFavoriteComponents)
      .values({ userId: session.user.id, componentSlug: slug })
      .onConflictDoNothing()

    res.status(200).json(favoriteMutationResponseSchema.parse({ slug, favorited: true }))
  })

  apiRouter.delete('/me/favorites/:slug', ...authGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')

    const slug = parseComponentSlugParam(req.params.slug)
    await requireDb()
      .db.delete(userFavoriteComponents)
      .where(
        and(
          eq(userFavoriteComponents.userId, session.user.id),
          eq(userFavoriteComponents.componentSlug, slug),
        ),
      )

    res.status(200).json(favoriteMutationResponseSchema.parse({ slug, favorited: false }))
  })
}
