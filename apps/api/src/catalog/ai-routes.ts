import type { DatabaseHandle } from '@marketplace/db'
import type { Request, Router } from 'express'

import { ApiHttpError } from '../errors'
import { toLlmsTxt } from './llms-adapter'
import { toComponentPrompt } from './prompt-adapter'
import { getComponentBySlug, getRegistryReleaseByVersion, listComponents } from './queries'
import { RegistryReleaseIntegrityError, readVerifiedRegistryRelease } from './registry'
import { parseSlugParam } from './requests'
import { toShadcnRegistryIndex } from './shadcn-adapter'

export interface AiRoutesDeps {
  requireDb: () => DatabaseHandle
  registryRoot: string
  /** Address of this API as people and agents outside see it. */
  publicApiUrl: (req: Request) => string
  webBaseUrl: string
}

/** Registers `/llms.txt`, `/r/registry.json` and `/r/:slug.prompt.md` (issue #542). */
export function registerAiRoutes(apiRouter: Router, deps: AiRoutesDeps): void {
  const { requireDb, registryRoot, publicApiUrl, webBaseUrl } = deps
  const published = () => listComponents(requireDb(), { page: 1, pageSize: 100, sort: 'name' })

  // AI-native registry index of published components.
  apiRouter.get('/llms.txt', async (req, res) => {
    const { rows } = await published()
    res
      .status(200)
      .type('text/plain; charset=utf-8')
      .send(toLlmsTxt(rows, publicApiUrl(req)))
  })

  // shadcn-compatible registry index (published items only).
  apiRouter.get('/r/registry.json', async (_req, res) => {
    const { rows } = await published()
    res.status(200).json(toShadcnRegistryIndex(rows))
  })

  // Public for Pro too: a Pro prompt is built from the catalog row alone, never from release files.
  apiRouter.get('/r/:slug.prompt.md', async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await getComponentBySlug(requireDb(), slug)
    if (!row) throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')

    let files: Awaited<ReturnType<typeof readVerifiedRegistryRelease>>['files'] = []
    if (row.accessTier === 'free') {
      const release = await getRegistryReleaseByVersion(requireDb(), row.id, row.latestVersion)
      if (!release) throw new ApiHttpError(404, 'NOT_FOUND', 'Component release not found')
      try {
        const verified = await readVerifiedRegistryRelease(
          registryRoot,
          row.slug,
          row.latestVersion,
          release.files,
        )
        files = verified.files
      } catch (error) {
        if (!(error instanceof RegistryReleaseIntegrityError)) throw error
        throw new ApiHttpError(500, 'REGISTRY_RELEASE_INVALID', 'Component release is invalid')
      }
    }

    res
      .status(200)
      .type('text/markdown; charset=utf-8')
      .send(toComponentPrompt({ row, files, webBaseUrl }))
  })
}
