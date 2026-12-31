/** Which GitHub account an admin connected to the Control Room, kept in their own browser. */
import type { Request, Response } from 'express'
import { z } from 'zod'
import { ApiHttpError } from '../../errors'
import { sealedCookie } from './cookie'
import type { GitHubApp } from './github-app'

const ATTEMPT_MS = 10 * 60 * 1000

const connectionSchema = z.object({
  /** The admin who connected. Somebody else signing in on this browser gets nothing. */
  userId: z.string(),
  accountId: z.string(),
  login: z.string(),
  token: z.string(),
  expiresAt: z.number(),
})
export type GitHubConnection = z.infer<typeof connectionSchema>

const attemptSchema = z.object({
  userId: z.string(),
  state: z.string(),
  verifier: z.string(),
  expiresAt: z.number(),
})

export type GitHubConnections = ReturnType<typeof createGitHubConnections>

export function createGitHubConnections(config: {
  app: GitHubApp
  secret: string
  secure: boolean
  now: () => Date
}) {
  const { app, now } = config
  const connected = sealedCookie('luva-control-room', connectionSchema, config)
  const attempts = sealedCookie('luva-control-room-attempt', attemptSchema, config)
  const isOf = (kept: { userId: string; expiresAt: number }, userId: string) =>
    kept.userId === userId && kept.expiresAt > now().getTime()

  function current(req: Request, userId: string): GitHubConnection | null {
    const connection = connected.read(req)
    return connection && isOf(connection, userId) ? connection : null
  }

  return {
    current,

    /** @returns Where to send the browser. */
    begin(res: Response, userId: string, switchAccount: boolean): string {
      const { url, state, verifier } = app.begin(switchAccount)
      const expiresAt = now().getTime() + ATTEMPT_MS
      attempts.write(res, { userId, state, verifier, expiresAt }, ATTEMPT_MS)
      return url
    },

    /** Accepts only the answer to the attempt this admin started in this browser. */
    async finish(req: Request, res: Response, userId: string): Promise<GitHubConnection> {
      const attempt = attempts.read(req)
      attempts.clear(res)
      const { code, state } = req.query
      if (!attempt || !isOf(attempt, userId) || attempt.state !== state || !code) {
        throw new ApiHttpError(
          400,
          'GITHUB_CONNECTION_INVALID',
          'This sign-in was not started here',
        )
      }
      const { lastsMs, ...identity } = await app.finish(String(code), attempt.verifier)
      const connection = { userId, ...identity, expiresAt: now().getTime() + lastsMs }
      connected.write(res, connection, lastsMs)
      return connection
    },

    async end(req: Request, res: Response, userId: string): Promise<void> {
      const connection = current(req, userId)
      connected.clear(res)
      if (connection) await app.revoke(connection.token)
    },
  }
}
