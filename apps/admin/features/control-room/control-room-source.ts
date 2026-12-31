/** The only module that knows how the Control Room reaches the API (#572). */
import {
  type ControlRoomResponse,
  controlRoomResponseSchema,
  type ReleaseTarget,
  type StartReleaseRequest,
} from '@marketplace/shared'
import {
  ApiClientError,
  apiFetchJson,
  apiMutateJson,
  resolveApiBaseUrl,
} from '@marketplace/web-kit/lib/api-client'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { createMockControlRoomSource } from './control-room-mock'

/** The API asks GitHub several questions in a row, so it gets longer than usual. */
const TIMEOUT_MS = 30_000

export type ControlRoomProblem =
  | 'github-account'
  | 'no-access'
  | 'not-configured'
  | 'github'
  | 'in-progress'
  | 'changed'
  | 'up-to-date'
  | 'retry'
  | 'unavailable'

export class ControlRoomError extends Error {
  readonly problem: ControlRoomProblem
  constructor(problem: ControlRoomProblem) {
    super(`Control Room: ${problem}`)
    this.name = 'ControlRoomError'
    this.problem = problem
  }
}

export interface ControlRoomSource {
  read(): Promise<ControlRoomResponse>
  start(request: StartReleaseRequest): Promise<void>
  /** Address that opens the build waiting to go live. */
  previewHref(target: ReleaseTarget): string
}

/** Problems that close the page: what was read before must not stay on screen. */
export const isClosed = (problem: ControlRoomProblem | null) =>
  problem === 'github-account' || problem === 'no-access'

const PROBLEM_BY_CODE: Record<string, ControlRoomProblem> = {
  GITHUB_ACCOUNT_REQUIRED: 'github-account',
  REPOSITORY_ACCESS_REQUIRED: 'no-access',
  RELEASE_IN_PROGRESS: 'in-progress',
  RELEASE_CANDIDATE_CHANGED: 'changed',
  RELEASE_UP_TO_DATE: 'up-to-date',
  RELEASE_RETRY_REQUIRED: 'retry',
}

function toProblem(error: unknown): ControlRoomError {
  if (!(error instanceof ApiClientError)) return new ControlRoomError('unavailable')
  const known = error.code ? PROBLEM_BY_CODE[error.code] : undefined
  if (known) return new ControlRoomError(known)
  // The admin area is already open, so a 503 here can only be the missing token.
  if (error.status === 503) return new ControlRoomError('not-configured')
  return new ControlRoomError(error.status === 502 ? 'github' : 'unavailable')
}

interface HttpDeps {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
}

export function createHttpControlRoomSource(deps: HttpDeps = {}): ControlRoomSource {
  const options = {
    ...deps,
    runtime: 'browser' as const,
    credentials: 'include' as const,
    timeoutMs: TIMEOUT_MS,
  }
  return {
    read: async () => {
      try {
        const payload = await apiFetchJson<unknown>('/admin/control-room', options)
        return controlRoomResponseSchema.parse(payload)
      } catch (error) {
        throw toProblem(error)
      }
    },
    start: async (request) => {
      try {
        await apiMutateJson('/admin/control-room/releases', request, options)
      } catch (error) {
        throw toProblem(error)
      }
    },
    previewHref: (target) => {
      const base = deps.publicApiUrl ?? resolveApiBaseUrl('browser')
      return `${base.replace(/\/$/, '')}/admin/control-room/preview/${target}`
    },
  }
}

export function getControlRoomSource(mode: ApiMode): ControlRoomSource {
  return mode === 'live' ? createHttpControlRoomSource() : createMockControlRoomSource()
}
