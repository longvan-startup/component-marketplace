/**
 * Super admin routes (issue #559). They sit behind the admin guard, which reads
 * the cookie session only, so a personal access token cannot reach them.
 */

import type { DatabaseHandle } from '@marketplace/db'
import {
  adminAuditLogQuerySchema,
  adminAuditLogResponseSchema,
  changeUserRoleRequestSchema,
  grantProRequestSchema,
  grantProResponseSchema,
  type Permission,
  revokeProRequestSchema,
  userRoleResponseSchema,
} from '@marketplace/shared'
import type { Request, RequestHandler, Router } from 'express'
import { z } from 'zod'

import { requirePermission } from '../auth/guards'
import { ApiHttpError } from '../errors'
import type { RedisHandle } from '../infra/redis'
import { forgetMembership } from '../membership/cache'
import {
  type AccessError,
  type AccessResult,
  changeUserRole,
  grantPro,
  revokePro,
} from './access-queries'
import { listAuditLog } from './audit-log'

export interface AccessRoutesDeps {
  adminGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
  redisHandle: RedisHandle | undefined
  now: () => Date
}

const ERRORS: Record<AccessError, [status: number, code: string, message: string]> = {
  ACTOR_FORBIDDEN: [403, 'FORBIDDEN', 'You do not have permission to change roles'],
  OWN_ROLE: [409, 'CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role'],
  USER_NOT_FOUND: [404, 'NOT_FOUND', 'User not found'],
  ALREADY_PRO: [409, 'ALREADY_PRO', 'This user already has a running Pro plan'],
  NO_GRANT: [409, 'NO_MANUAL_GRANT', 'This user has no Pro plan that was given by hand'],
}

function unwrap<T>(result: AccessResult<T>): T {
  if (result.ok) return result.value
  throw new ApiHttpError(...ERRORS[result.error])
}

function parse<T>(schema: z.ZodType<T>, input: unknown, code = 'VALIDATION_BODY'): T {
  const parsed = schema.safeParse(input)
  if (parsed.success) return parsed.data
  const details = parsed.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
  throw new ApiHttpError(422, code, 'Invalid request', details.slice(0, 20))
}

function ids(req: Request): { actorId: string; targetId: string } {
  const actorId = req.authSession?.user.id
  if (!actorId) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
  const target = z.uuid().safeParse(req.params.id)
  if (!target.success) throw new ApiHttpError(404, 'NOT_FOUND', 'User not found')
  return { actorId, targetId: target.data }
}

export function registerAccessRoutes(apiRouter: Router, deps: AccessRoutesDeps): void {
  const { adminGuard, requireDb, redisHandle, now } = deps
  const guard = (permission: Permission) => [...adminGuard, requirePermission(permission)]

  apiRouter.patch('/admin/users/:id/role', ...guard('users.setRole'), async (req, res) => {
    const { actorId, targetId } = ids(req)
    const body = parse(changeUserRoleRequestSchema, req.body)
    const role = unwrap(await changeUserRole(requireDb(), actorId, targetId, body, now()))
    res.status(200).json(userRoleResponseSchema.parse({ id: targetId, role }))
  })

  apiRouter.post('/admin/users/:id/pro', ...guard('membership.grant'), async (req, res) => {
    const { actorId, targetId } = ids(req)
    const body = parse(grantProRequestSchema, req.body)
    const db = requireDb()
    const end = unwrap(await grantPro(db, actorId, targetId, body, now()))
    await forgetMembership(db, targetId, redisHandle)
    res
      .status(201)
      .json(grantProResponseSchema.parse({ id: targetId, currentPeriodEnd: end.toISOString() }))
  })

  apiRouter.post('/admin/users/:id/pro/revoke', ...guard('membership.grant'), async (req, res) => {
    const { actorId, targetId } = ids(req)
    const { reason } = parse(revokeProRequestSchema, req.body)
    const db = requireDb()
    unwrap(await revokePro(db, actorId, targetId, reason, now()))
    await forgetMembership(db, targetId, redisHandle)
    res.status(204).end()
  })

  apiRouter.get('/admin/audit-log', ...guard('audit.read'), async (req, res) => {
    const query = parse(adminAuditLogQuerySchema, req.query, 'VALIDATION_QUERY')
    const { items, total } = await listAuditLog(requireDb(), query)
    res.status(200).json(
      adminAuditLogResponseSchema.parse({
        items,
        page: query.page,
        pageSize: query.pageSize,
        total,
      }),
    )
  })
}
