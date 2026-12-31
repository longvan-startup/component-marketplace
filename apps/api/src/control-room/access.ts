/**
 * Who may use the Control Room. An admin of this site is not enough: the person also
 * connects their own GitHub account, and that account needs write access to the repository.
 */
import type { Request, RequestHandler, Response } from 'express'
import { ApiHttpError } from '../errors'
import type { GitHubConnection, GitHubConnections } from './connection/connection'
import type { GitHubClient } from './github'
import type { ControlRoom } from './service'

/** The page reads every few seconds. A removed collaborator loses it within a minute. */
const ALLOWED_MS = 60_000
/** The repository is public, so GitHub answers "read" for everybody. */
const WRITERS = new Set(['write', 'admin'])

/** @returns Whether this GitHub account can write to the repository. */
export function createRepositoryAccess(github: GitHubClient, now: () => Date) {
  let allowedUntil = 0

  return async (accountId: string, options: { fresh: boolean }): Promise<boolean> => {
    if (!options.fresh && allowedUntil > now().getTime()) return true
    const permission = await github.permissionOf(accountId)
    const allowed = permission !== null && WRITERS.has(permission)
    allowedUntil = allowed ? now().getTime() + ALLOWED_MS : 0
    return allowed
  }
}

/** One room for each connection, so nobody is served with the token of another person. */
export function createRooms(open: (token: string) => ControlRoom, now: () => Date) {
  const rooms = new Map<string, { expiresAt: number; room: ControlRoom }>()

  return ({ token, expiresAt }: GitHubConnection): ControlRoom => {
    for (const [key, entry] of rooms) {
      if (entry.expiresAt <= now().getTime()) rooms.delete(key)
    }
    const known = rooms.get(token)
    if (known) return known.room
    const room = open(token)
    rooms.set(token, { expiresAt, room })
    return room
  }
}

export interface ControlRoomAccess {
  connections: GitHubConnections
  roomOf: (connection: GitHubConnection) => ControlRoom
}

interface OpenRoom {
  room: ControlRoom
  connection: GitHubConnection
}

/** The room and the GitHub account of the person, once `requireRepositoryAccess` let them in. */
export function openRoom(res: Response): OpenRoom {
  return res.locals.controlRoom
}

/** Runs after `adminGuard`. Anything but a read asks GitHub again. */
export function requireRepositoryAccess(access: () => ControlRoomAccess): RequestHandler {
  return async (req: Request, res, next) => {
    const { connections, roomOf } = access()
    const userId = req.authSession?.user.id
    const connection = userId ? connections.current(req, userId) : null
    if (!connection) {
      throw new ApiHttpError(403, 'GITHUB_CONNECTION_REQUIRED', 'Connect a GitHub account first')
    }
    const room = roomOf(connection)
    if (!(await room.allows(connection.accountId, { fresh: req.method !== 'GET' }))) {
      throw new ApiHttpError(403, 'REPOSITORY_ACCESS_REQUIRED', 'No write access to the repository')
    }
    res.locals.controlRoom = { room, connection } satisfies OpenRoom
    next()
  }
}
