/**
 * Who may use the Control Room. An admin of this site is not enough: the person also
 * needs write access to the repository, checked on GitHub with their linked account.
 */
import { type DatabaseHandle, schema } from '@marketplace/db'
import { and, eq } from 'drizzle-orm'
import type { Request, RequestHandler, Response } from 'express'
import { ApiHttpError } from '../errors'
import type { GitHubClient } from './github'

/** The page reads every few seconds. A removed collaborator loses it within a minute. */
const ALLOWED_MS = 60_000
/** The repository is public, so GitHub answers "read" for everybody. */
const WRITERS = new Set(['write', 'admin'])

/** @returns Whether one of these GitHub accounts can write to the repository. */
export function createRepositoryAccess(github: GitHubClient, now: () => Date) {
  const allowedUntil = new Map<string, number>()

  return async (accountIds: readonly string[], options: { fresh: boolean }): Promise<boolean> => {
    for (const id of accountIds) {
      if (!options.fresh && (allowedUntil.get(id) ?? 0) > now().getTime()) return true
      const permission = await github.permissionOf(id)
      if (permission && WRITERS.has(permission)) {
        allowedUntil.set(id, now().getTime() + ALLOWED_MS)
        return true
      }
      allowedUntil.delete(id)
    }
    return false
  }
}

/** GitHub accounts this user signed in with, as GitHub's own numeric IDs. */
export function linkedGitHubAccounts(requireDb: () => DatabaseHandle) {
  const { accounts } = schema
  return async (userId: string): Promise<string[]> => {
    const rows = await requireDb()
      .db.select({ id: accounts.accountId })
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.providerId, 'github')))
    return rows.map((row) => row.id)
  }
}

export interface RepositoryGuardDeps {
  /** Throws while the release token is missing: GitHub cannot be asked then. */
  allows: () => ReturnType<typeof createRepositoryAccess>
  githubAccounts: (userId: string) => Promise<string[]>
}

/** The GitHub accounts of the person, once `requireRepositoryAccess` let them in. */
export const githubAccountIds = (res: Response): string[] => res.locals.githubAccountIds ?? []

/** Runs after `adminGuard`. Anything but a read asks GitHub again. */
export function requireRepositoryAccess(deps: RepositoryGuardDeps): RequestHandler {
  return async (req: Request, res, next) => {
    const allows = deps.allows()
    const userId = req.authSession?.user.id
    const accountIds = userId ? await deps.githubAccounts(userId) : []
    if (accountIds.length === 0) {
      throw new ApiHttpError(403, 'GITHUB_ACCOUNT_REQUIRED', 'No GitHub account is linked')
    }
    if (!(await allows(accountIds, { fresh: req.method !== 'GET' }))) {
      throw new ApiHttpError(403, 'REPOSITORY_ACCESS_REQUIRED', 'No write access to the repository')
    }
    res.locals.githubAccountIds = accountIds
    next()
  }
}
