/** The only module that knows how the Control Room reaches the API (#572). */
import {
  type ApprovalResponse,
  approvalResponseSchema,
  type ControlRoomActionsResponse,
  type ControlRoomJobs,
  type ControlRoomResponse,
  controlRoomActionsResponseSchema,
  controlRoomJobsResponseSchema,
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
  | 'connect'
  | 'no-access'
  | 'not-configured'
  | 'app-access'
  | 'github'
  | 'in-progress'
  | 'changed'
  | 'up-to-date'
  | 'retry'
  | 'unavailable'
  | 'not-rerunnable'
  | 'not-waiting'
  | 'not-approver'
  | 'approval-setup'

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
  /** Recent GitHub Actions runs. */
  actions(): Promise<ControlRoomActionsResponse>
  jobs(actionId: number): Promise<ControlRoomJobs>
  /** Whether this person may approve a waiting run, and who may. */
  approval(actionId: number): Promise<ApprovalResponse>
  approve(actionId: number): Promise<void>
  /** Runs the failed jobs of a check or a build again. */
  rerun(actionId: number): Promise<void>
  /** Address that sends this person to GitHub to connect, or to pick another account. */
  connectHref(switchAccount?: boolean): string
  disconnect(): Promise<void>
  /** Address that opens the build waiting to go live. */
  previewHref(target: ReleaseTarget): string
}

/** Problems that close the page: what was read before must not stay on screen. */
export const isClosed = (problem: ControlRoomProblem | null) =>
  problem === 'connect' || problem === 'no-access'

const PROBLEM_BY_CODE: Record<string, ControlRoomProblem> = {
  GITHUB_CONNECTION_REQUIRED: 'connect',
  GITHUB_APP_NOT_ALLOWED: 'app-access',
  REPOSITORY_ACCESS_REQUIRED: 'no-access',
  RELEASE_IN_PROGRESS: 'in-progress',
  RELEASE_CANDIDATE_CHANGED: 'changed',
  RELEASE_UP_TO_DATE: 'up-to-date',
  RELEASE_RETRY_REQUIRED: 'retry',
  APPROVAL_NOT_WAITING: 'not-waiting',
  APPROVER_REQUIRED: 'not-approver',
  APPROVAL_NOT_SET_UP: 'approval-setup',
  ACTION_NOT_RERUNNABLE: 'not-rerunnable',
}

function toProblem(error: unknown): ControlRoomError {
  if (!(error instanceof ApiClientError)) return new ControlRoomError('unavailable')
  const known = error.code ? PROBLEM_BY_CODE[error.code] : undefined
  if (known) return new ControlRoomError(known)
  // The admin area is already open, so a 503 here can only be the missing GitHub App.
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
  const get = async <T>(path: string, parse: (payload: unknown) => T): Promise<T> => {
    try {
      return parse(await apiFetchJson<unknown>(`/admin/control-room${path}`, options))
    } catch (error) {
      throw toProblem(error)
    }
  }
  const send = async (path: string, body?: unknown): Promise<void> => {
    try {
      await apiMutateJson(`/admin/control-room${path}`, body, options)
    } catch (error) {
      throw toProblem(error)
    }
  }
  const base = () => (deps.publicApiUrl ?? resolveApiBaseUrl('browser')).replace(/\/$/, '')
  return {
    read: () => get('', (payload) => controlRoomResponseSchema.parse(payload)),
    start: (request) => send('/releases', request),
    actions: () => get('/actions', (payload) => controlRoomActionsResponseSchema.parse(payload)),
    jobs: (id) =>
      get(`/actions/${id}/jobs`, (payload) => controlRoomJobsResponseSchema.parse(payload).jobs),
    approval: (id) =>
      get(`/actions/${id}/approval`, (payload) => approvalResponseSchema.parse(payload)),
    approve: (id) => send(`/actions/${id}/approve`),
    rerun: (id) => send(`/actions/${id}/rerun`),
    connectHref: (switchAccount) =>
      `${base()}/admin/control-room/github/connect${switchAccount ? '?switch=1' : ''}`,
    disconnect: () => send('/github/disconnect'),
    previewHref: (target) => `${base()}/admin/control-room/preview/${target}`,
  }
}

export function getControlRoomSource(mode: ApiMode): ControlRoomSource {
  return mode === 'live' ? createHttpControlRoomSource() : createMockControlRoomSource()
}
