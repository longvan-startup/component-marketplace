import { disconnectGitHubResponseSchema } from '@marketplace/shared'
import type { Request, RequestHandler, Router } from 'express'
import { ApiHttpError } from '../../errors'
import type { GitHubConnections } from './connection'

const adminId = (req: Request): string => {
  const id = req.authSession?.user.id
  if (id) return id
  throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
}

/** Registers `/admin/control-room/github/*`: connect, the way back from GitHub, disconnect. */
export function registerConnectionRoutes(
  apiRouter: Router,
  deps: {
    adminGuard: RequestHandler[]
    connections: () => GitHubConnections
    /** Address of the Control Room page, where the browser ends. */
    pageUrl: () => string
  },
): void {
  const { adminGuard, connections, pageUrl } = deps
  const quiet: RequestHandler = (_req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
    next()
  }

  apiRouter.get('/admin/control-room/github/connect', ...adminGuard, quiet, (req, res) => {
    res.redirect(302, connections().begin(res, adminId(req), req.query.switch === '1'))
  })

  // The browser is on its way back from GitHub, so a failure is shown on the page.
  apiRouter.get('/admin/control-room/github/callback', ...adminGuard, quiet, async (req, res) => {
    const userId = adminId(req)
    try {
      const { login } = await connections().finish(req, res, userId)
      console.log('[control-room] GitHub connected', { adminId: userId, login })
      res.redirect(302, pageUrl())
    } catch (error) {
      if (!(error instanceof ApiHttpError)) throw error
      const cancelled = req.query.error === 'access_denied'
      res.redirect(302, cancelled ? pageUrl() : `${pageUrl()}?github=failed`)
    }
  })

  apiRouter.post(
    '/admin/control-room/github/disconnect',
    ...adminGuard,
    quiet,
    async (req, res) => {
      await connections().end(req, res, adminId(req))
      res.json(disconnectGitHubResponseSchema.parse({ status: 'disconnected' }))
    },
  )
}
