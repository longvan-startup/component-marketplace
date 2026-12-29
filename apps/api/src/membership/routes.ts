import type { DatabaseHandle } from '@marketplace/db'
import { checkoutRequestSchema } from '@marketplace/shared'
import type { RequestHandler, Router } from 'express'

import { ApiHttpError } from '../errors'
import type { RedisHandle } from '../infra/redis'
import type { MembershipEmailSender } from './email'
import { listMembershipHistory } from './history'
import { cancelMembership, checkoutMock, getMembership, listPlans } from './service'

export interface MembershipRoutesDeps {
  membershipGuard: RequestHandler[]
  requireDb: () => DatabaseHandle
  redisHandle: RedisHandle | undefined
  mockCheckoutEnabled: boolean
  now: () => Date
  sendEmail: MembershipEmailSender
}

/** Registers `/plans`, `/me/membership` (+ `/history`), and `/membership/checkout|cancel`. */
export function registerMembershipRoutes(apiRouter: Router, deps: MembershipRoutesDeps): void {
  const { membershipGuard, requireDb, redisHandle, mockCheckoutEnabled, now, sendEmail } = deps

  apiRouter.get('/plans', async (_req, res) => {
    res.status(200).json({ plans: listPlans() })
  })

  apiRouter.get('/me/membership', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const membership = await getMembership(requireDb(), session.user.id, now(), redisHandle)
    res.status(200).json(membership)
  })

  apiRouter.get('/me/membership/history', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    res.status(200).json(await listMembershipHistory(requireDb(), session.user.id, now()))
  })

  apiRouter.post('/membership/checkout', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    if (!mockCheckoutEnabled) {
      throw new ApiHttpError(403, 'MOCK_CHECKOUT_DISABLED', 'Mock checkout is disabled')
    }
    const body = checkoutRequestSchema.parse(req.body ?? {})
    if (body.provider !== 'mock') {
      throw new ApiHttpError(400, 'INVALID_PROVIDER', 'Unsupported provider')
    }
    try {
      const { changed, ...result } = await checkoutMock(
        requireDb(),
        session.user.id,
        body.interval,
        now(),
        redisHandle,
      )
      if (changed) {
        await sendEmail({
          kind: 'pro-activated',
          user: session.user,
          interval: body.interval,
          currentPeriodEnd: result.currentPeriodEnd,
          cookie: req.headers.cookie,
        })
      }
      res.status(200).json(result)
    } catch (error) {
      if (error instanceof Error && error.message === 'INTERVAL_CHANGE_NOT_ALLOWED') {
        throw new ApiHttpError(
          409,
          'INTERVAL_CHANGE_NOT_ALLOWED',
          'Cannot change billing interval while subscription is active',
        )
      }
      throw error
    }
  })

  apiRouter.post('/membership/cancel', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const canceled = await cancelMembership(requireDb(), session.user.id, now(), redisHandle)
    if (!canceled) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'No active subscription')
    }
    const { changed, ...result } = canceled
    if (changed) {
      await sendEmail({
        kind: 'pro-canceled',
        user: session.user,
        currentPeriodEnd: result.currentPeriodEnd,
        cookie: req.headers.cookie,
      })
    }
    res.status(200).json(result)
  })
}
