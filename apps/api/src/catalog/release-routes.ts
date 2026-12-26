import { type DatabaseHandle, schema } from '@marketplace/db'
import {
  type ComponentReleaseNote,
  catalogVersionSchema,
  componentReleaseResponseSchema,
  componentReleasesResponseSchema,
} from '@marketplace/shared'
import { and, desc, eq, sql } from 'drizzle-orm'
import type { RequestHandler, Router } from 'express'

import { ApiHttpError } from '../errors'
import { parseUpdateReleaseNoteRequest } from './admin-requests'
import { getComponentAnyStatus, getComponentBySlug } from './queries'
import { parseSlugParam } from './requests'

const { componentReleases } = schema

export interface ReleaseRoutesDeps {
  adminGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
  cacheControl: string
}

function toReleaseNote(row: typeof componentReleases.$inferSelect): ComponentReleaseNote {
  return {
    version: row.version,
    changelog: row.changelog,
    isBreaking: row.isBreaking,
    createdAt: row.createdAt.toISOString(),
  }
}

function releaseNotFound(): ApiHttpError {
  return new ApiHttpError(404, 'NOT_FOUND', 'Component release not found')
}

/** Registers the public release list and the admin release-note editor (#503). */
export function registerReleaseRoutes(apiRouter: Router, deps: ReleaseRoutesDeps): void {
  const { adminGuard, requireDb, cacheControl } = deps

  apiRouter.get('/components/:slug/releases', async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    // Drafts look the same as missing components.
    const component = await getComponentBySlug(requireDb(), slug)
    if (!component) throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')

    const rows = await requireDb()
      .db.select()
      .from(componentReleases)
      .where(eq(componentReleases.componentId, component.id))
      // Numeric order, so that 1.10.0 comes before 1.9.0.
      .orderBy(desc(sql`string_to_array(${componentReleases.version}, '.')::numeric[]`))

    res.setHeader('Cache-Control', cacheControl)
    res.status(200).json(componentReleasesResponseSchema.parse({ items: rows.map(toReleaseNote) }))
  })

  apiRouter.patch('/admin/components/:slug/releases/:version', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const version = catalogVersionSchema.safeParse(req.params.version)
    const body = parseUpdateReleaseNoteRequest(req.body)
    // Admins may write notes before a component is published.
    const component = await getComponentAnyStatus(requireDb(), slug)
    if (!component || !version.success) throw releaseNotFound()

    const [row] = await requireDb()
      .db.update(componentReleases)
      .set(body)
      .where(
        and(
          eq(componentReleases.componentId, component.id),
          eq(componentReleases.version, version.data),
        ),
      )
      .returning()
    if (!row) throw releaseNotFound()

    res.status(200).json(componentReleaseResponseSchema.parse({ item: toReleaseNote(row) }))
  })
}
