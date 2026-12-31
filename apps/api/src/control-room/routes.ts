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
import { githubAccountIds, requireRepositoryAccess } from './access'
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

function runId(raw: unknown): number {
  const id = typeof raw === 'string' && /^\d{1,15}$/.test(raw) ? Number(raw) : 0
  if (id > 0) return id
  throw new ApiHttpError(404, 'NOT_FOUND', 'There is no such run')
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

  apiRouter.get('/admin/control-room/actions', ...guard, async (_req, res) => {
    const response = await requireRoom().actions.list()
    res.set('Cache-Control', 'no-store').json(controlRoomActionsResponseSchema.parse(response))
  })

  apiRouter.get('/admin/control-room/actions/:id/jobs', ...guard, async (req, res) => {
    const jobs = await requireRoom().actions.jobs(runId(req.params.id))
    res.set('Cache-Control', 'no-store').json(controlRoomJobsResponseSchema.parse({ jobs }))
  })

  apiRouter.get('/admin/control-room/actions/:id/approval', ...guard, async (req, res) => {
    const id = runId(req.params.id)
    const approval = await requireRoom().approval.read(id, githubAccountIds(res))
    res.set('Cache-Control', 'no-store').json(approvalResponseSchema.parse(approval))
  })

  apiRouter.post('/admin/control-room/actions/:id/approve', ...guard, async (req, res) => {
    const room = requireRoom()
    const id = runId(req.params.id)
    await room.approval.approve(id, githubAccountIds(res))
    room.forget()
    console.log('[control-room] run approved', { adminId: req.authSession?.user.id, runId: id })
    res.json(approveActionResponseSchema.parse({ status: 'approved' }))
  })

  apiRouter.post('/admin/control-room/actions/:id/rerun', ...guard, async (req, res) => {
    const id = runId(req.params.id)
    await requireRoom().actions.rerun(id)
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
