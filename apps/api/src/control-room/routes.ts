import {
  controlRoomResponseSchema,
  releaseTargetSchema,
  startReleaseRequestSchema,
  startReleaseResponseSchema,
} from '@marketplace/shared'
import type { RequestHandler, Router } from 'express'
import type { ApiEnv } from '../env'
import { ApiHttpError } from '../errors'
import { requireRepositoryAccess } from './access'
import { createGitHubClient } from './github'
import { type ControlRoom, createControlRoom } from './service'

/** The Control Room of this environment, or null until the release token is set. */
export function controlRoomFromEnv(env: ApiEnv, now: () => Date): ControlRoom | null {
  if (!env.GITHUB_RELEASE_TOKEN) return null
  return createControlRoom({
    github: createGitHubClient({
      token: env.GITHUB_RELEASE_TOKEN,
      repository: env.GITHUB_RELEASE_REPOSITORY,
    }),
    previewSecrets: {
      'vercel-services': env.VERCEL_AUTOMATION_BYPASS_SECRET,
      'vercel-admin': env.VERCEL_ADMIN_BYPASS_SECRET,
    },
    now,
  })
}

/** Registers `/admin/control-room*`, for admins who can also write to the repository. */
export function registerControlRoomRoutes(
  apiRouter: Router,
  deps: {
    adminGuard: RequestHandler[]
    controlRoom: ControlRoom | null
    githubAccounts: (userId: string) => Promise<string[]>
  },
): void {
  const requireRoom = () => {
    if (deps.controlRoom) return deps.controlRoom
    throw new ApiHttpError(503, 'CONTROL_ROOM_NOT_CONFIGURED', 'The release token is not set')
  }
  const guard = [
    ...deps.adminGuard,
    requireRepositoryAccess({
      allows: () => requireRoom().allows,
      githubAccounts: deps.githubAccounts,
    }),
  ]

  apiRouter.get('/admin/control-room', ...guard, async (_req, res) => {
    const overview = await requireRoom().overview()
    res.status(200).set('Cache-Control', 'no-store').json(controlRoomResponseSchema.parse(overview))
  })

  // A redirect, so the preview secret is never part of a JSON response.
  apiRouter.get('/admin/control-room/preview/:target', ...guard, async (req, res) => {
    const target = releaseTargetSchema.safeParse(req.params.target)
    const url = target.success ? await requireRoom().previewUrl(target.data) : null
    if (!url) throw new ApiHttpError(404, 'NOT_FOUND', 'There is no build to preview')
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }).redirect(302, url)
  })

  apiRouter.post('/admin/control-room/releases', ...guard, async (req, res) => {
    const body = startReleaseRequestSchema.safeParse(req.body)
    if (!body.success) {
      throw new ApiHttpError(422, 'VALIDATION_BODY', 'Invalid release request')
    }
    await requireRoom().start(body.data)
    // GitHub names the token's owner as the actor, so the admin is recorded here.
    console.log('[control-room] release requested', {
      adminId: req.authSession?.user.id,
      target: body.data.target,
      sha: body.data.sha,
    })
    res.status(202).json(startReleaseResponseSchema.parse({ status: 'requested' }))
  })
}
