import {
  approvalResponseSchema,
  approveActionResponseSchema,
  controlRoomActionsResponseSchema,
  controlRoomJobsResponseSchema,
  controlRoomResponseSchema,
  releaseTargetSchema,
  rerunActionResponseSchema,
  startReleaseRequestSchema,
  startReleaseResponseSchema,
} from '@marketplace/shared'
import type { RequestHandler, Router } from 'express'
import type { ApiEnv } from '../env'
import { ApiHttpError } from '../errors'
import { type ControlRoomAccess, createRooms, openRoom, requireRepositoryAccess } from './access'
import { createGitHubConnections } from './connection/connection'
import { createGitHubApp } from './connection/github-app'
import { registerConnectionRoutes } from './connection/routes'
import { createGitHubClient } from './github'
import { createControlRoom } from './service'

export interface ControlRoomSetup extends ControlRoomAccess {
  /** Address of the Control Room page in the admin site. */
  pageUrl: string
}

/** The Control Room of this environment, or null until the GitHub App is set. */
export function controlRoomFromEnv(env: ApiEnv, now: () => Date): ControlRoomSetup | null {
  const { GITHUB_APP_CLIENT_ID, GITHUB_APP_CLIENT_SECRET, ADMIN_URL, BETTER_AUTH_SECRET } = env
  if (!GITHUB_APP_CLIENT_ID || !GITHUB_APP_CLIENT_SECRET || !ADMIN_URL || !BETTER_AUTH_SECRET) {
    return null
  }
  // The admin site forwards `/api` to this server, so its cookies belong to that address.
  const production = env.NODE_ENV === 'production'
  const apiUrl = production ? `${ADMIN_URL}/api` : `http://localhost:${env.PORT}`
  return {
    pageUrl: `${ADMIN_URL}/control-room`,
    connections: createGitHubConnections({
      app: createGitHubApp({
        clientId: GITHUB_APP_CLIENT_ID,
        clientSecret: GITHUB_APP_CLIENT_SECRET,
        callbackUrl: `${apiUrl}/admin/control-room/github/callback`,
      }),
      secret: BETTER_AUTH_SECRET,
      secure: production,
      now,
    }),
    roomOf: createRooms(
      (token) =>
        createControlRoom({
          github: createGitHubClient({ token, repository: env.GITHUB_RELEASE_REPOSITORY }),
          previewSecrets: {
            'vercel-services': env.VERCEL_AUTOMATION_BYPASS_SECRET,
            'vercel-admin': env.VERCEL_ADMIN_BYPASS_SECRET,
          },
          now,
        }),
      now,
    ),
  }
}

function runId(raw: unknown): number {
  const id = typeof raw === 'string' && /^\d{1,15}$/.test(raw) ? Number(raw) : 0
  if (id > 0) return id
  throw new ApiHttpError(404, 'NOT_FOUND', 'There is no such run')
}

/** Registers `/admin/control-room*`, for admins who can also write to the repository. */
export function registerControlRoomRoutes(
  apiRouter: Router,
  deps: { adminGuard: RequestHandler[]; setup: ControlRoomSetup | null },
): void {
  const { adminGuard } = deps
  const setup = () => {
    if (deps.setup) return deps.setup
    throw new ApiHttpError(503, 'CONTROL_ROOM_NOT_CONFIGURED', 'The GitHub App is not set')
  }
  const guard = [...adminGuard, requireRepositoryAccess(setup)]

  registerConnectionRoutes(apiRouter, {
    adminGuard,
    connections: () => setup().connections,
    pageUrl: () => setup().pageUrl,
  })

  apiRouter.get('/admin/control-room', ...guard, async (_req, res) => {
    const { room, connection } = openRoom(res)
    const overview = { ...(await room.overview()), viewer: { login: connection.login } }
    res.status(200).set('Cache-Control', 'no-store').json(controlRoomResponseSchema.parse(overview))
  })

  // A redirect, so the preview secret is never part of a JSON response.
  apiRouter.get('/admin/control-room/preview/:target', ...guard, async (req, res) => {
    const target = releaseTargetSchema.safeParse(req.params.target)
    const url = target.success ? await openRoom(res).room.previewUrl(target.data) : null
    if (!url) throw new ApiHttpError(404, 'NOT_FOUND', 'There is no build to preview')
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }).redirect(302, url)
  })

  apiRouter.get('/admin/control-room/actions', ...guard, async (_req, res) => {
    const response = await openRoom(res).room.actions.list()
    res.set('Cache-Control', 'no-store').json(controlRoomActionsResponseSchema.parse(response))
  })

  apiRouter.get('/admin/control-room/actions/:id/jobs', ...guard, async (req, res) => {
    const jobs = await openRoom(res).room.actions.jobs(runId(req.params.id))
    res.set('Cache-Control', 'no-store').json(controlRoomJobsResponseSchema.parse({ jobs }))
  })

  apiRouter.get('/admin/control-room/actions/:id/approval', ...guard, async (req, res) => {
    const { room, connection } = openRoom(res)
    const approval = await room.approval.read(runId(req.params.id), connection.accountId)
    res.set('Cache-Control', 'no-store').json(approvalResponseSchema.parse(approval))
  })

  apiRouter.post('/admin/control-room/actions/:id/approve', ...guard, async (req, res) => {
    const { room, connection } = openRoom(res)
    const id = runId(req.params.id)
    await room.approval.approve(id, connection.accountId)
    room.forget()
    console.log('[control-room] run approved', { adminId: req.authSession?.user.id, runId: id })
    res.json(approveActionResponseSchema.parse({ status: 'approved' }))
  })

  apiRouter.post('/admin/control-room/actions/:id/rerun', ...guard, async (req, res) => {
    const id = runId(req.params.id)
    await openRoom(res).room.actions.rerun(id)
    console.log('[control-room] rerun requested', {
      adminId: req.authSession?.user.id,
      runId: id,
    })
    res.status(202).json(rerunActionResponseSchema.parse({ status: 'requested' }))
  })

  apiRouter.post('/admin/control-room/releases', ...guard, async (req, res) => {
    const body = startReleaseRequestSchema.safeParse(req.body)
    if (!body.success) {
      throw new ApiHttpError(422, 'VALIDATION_BODY', 'Invalid release request')
    }
    await openRoom(res).room.start(body.data)
    console.log('[control-room] release requested', {
      adminId: req.authSession?.user.id,
      target: body.data.target,
      sha: body.data.sha,
    })
    res.status(202).json(startReleaseResponseSchema.parse({ status: 'requested' }))
  })
}
