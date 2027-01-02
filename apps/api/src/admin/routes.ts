import type { DatabaseHandle } from '@marketplace/db'
import {
  adminComponentDetailResponseSchema,
  adminInstallStatsQuerySchema,
  adminInstallStatsResponseSchema,
  adminStatsResponseSchema,
  adminUsersListResponseSchema,
} from '@marketplace/shared'
import type { RequestHandler, Router } from 'express'

import {
  insertComponent,
  listAdminComponents,
  setPublished,
  updateComponent,
} from '../catalog/admin-queries'
import {
  parseAdminComponentsListRequest,
  parseAdminUsersListRequest,
  parseCreateComponentRequest,
  parseUpdateComponentRequest,
} from '../catalog/admin-requests'
import { toCatalogComponent } from '../catalog/mapper'
import { getComponentAnyStatus } from '../catalog/queries'
import { parseSlugParam } from '../catalog/requests'
import { ApiHttpError } from '../errors'
import type { RedisHandle } from '../infra/redis'
import { registerAccessRoutes } from './access-routes'
import { getAdminInstallStats } from './install-stats'
import { getAdminStats, listAdminUsers } from './queries'

export interface AdminRoutesDeps {
  adminGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
  redisHandle: RedisHandle | undefined
  now: () => Date
}

/** Registers `/admin/*` catalog, stats, and user-directory routes. */
export function registerAdminRoutes(apiRouter: Router, deps: AdminRoutesDeps): void {
  const { adminGuard, requireDb, now } = deps
  registerAccessRoutes(apiRouter, deps)

  apiRouter.get('/admin/components', ...adminGuard, async (req, res) => {
    const request = parseAdminComponentsListRequest(req.query as unknown as Record<string, unknown>)
    const { rows, total } = await listAdminComponents(requireDb(), request)
    res.status(200).json({
      items: rows,
      page: request.page,
      pageSize: request.pageSize,
      total,
    })
  })

  // GET /admin/components/:slug — full detail including drafts for edit form.
  apiRouter.get('/admin/components/:slug', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await getComponentAnyStatus(requireDb(), slug)
    if (!row) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    res
      .status(200)
      .json(adminComponentDetailResponseSchema.parse({ item: toCatalogComponent(row) }))
  })

  apiRouter.get('/admin/stats', ...adminGuard, async (_req, res) => {
    const stats = await getAdminStats(requireDb(), now())
    res.status(200).json(adminStatsResponseSchema.parse(stats))
  })

  // GET /admin/stats/installs — hourly (today/yesterday) or daily (7d/30d) UTC rollups.
  apiRouter.get('/admin/stats/installs', ...adminGuard, async (req, res) => {
    const parsed = adminInstallStatsQuerySchema.safeParse(req.query)
    if (!parsed.success) {
      throw new ApiHttpError(422, 'VALIDATION_QUERY', 'Invalid query parameters')
    }
    const stats = await getAdminInstallStats(requireDb(), parsed.data.range, now())
    res.status(200).json(adminInstallStatsResponseSchema.parse(stats))
  })

  apiRouter.get('/admin/users', ...adminGuard, async (req, res) => {
    const request = parseAdminUsersListRequest(req.query as unknown as Record<string, unknown>)
    const { rows, total } = await listAdminUsers(requireDb(), request, now())
    res.status(200).json(
      adminUsersListResponseSchema.parse({
        items: rows,
        page: request.page,
        pageSize: request.pageSize,
        total,
      }),
    )
  })

  // POST /admin/components — creates draft; isPublished is always false.
  apiRouter.post('/admin/components', ...adminGuard, async (req, res) => {
    const body = parseCreateComponentRequest(req.body)
    const authorId = req.authSession?.user.id
    if (!authorId) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const row = await insertComponent(requireDb(), body, authorId)
    res.status(201).json({ item: toCatalogComponent(row) })
  })

  // PATCH /admin/components/:slug — edits metadata; never flips isPublished.
  apiRouter.patch('/admin/components/:slug', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const body = parseUpdateComponentRequest(req.body)
    const row = await updateComponent(requireDb(), slug, body)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  apiRouter.post('/admin/components/:slug/publish', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await setPublished(requireDb(), slug, true)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  apiRouter.post('/admin/components/:slug/unpublish', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await setPublished(requireDb(), slug, false)
    res.status(200).json({ item: toCatalogComponent(row) })
  })
}
