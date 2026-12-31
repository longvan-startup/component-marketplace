/** GitHub Actions as the Control Room shows them: recent runs, their jobs, and a rerun. */
import type {
  ActionKind,
  ControlRoomAction,
  ControlRoomActionsResponse,
  ControlRoomJobs,
} from '@marketplace/shared'
import { ApiHttpError } from '../errors'
import type { GitHubClient } from './github'
import type { GitHubActionRun } from './github-schemas'
import { commitTitle, pipelineState, releaseOf } from './runs'

const CACHE_MS = 10_000
const SHOWN = 20
const KIND_BY_PATH: Record<string, ActionKind> = {
  '.github/workflows/ci.yml': 'check',
  '.github/workflows/cd.yml': 'build',
  '.github/workflows/db-migrate.yml': 'database',
  '.github/workflows/release.yml': 'release',
}

/** @returns null for a workflow the page does not follow, and for a run that had nothing to do. */
export function actionOf(run: GitHubActionRun): ControlRoomAction | null {
  const kind = KIND_BY_PATH[run.path]
  const state = pipelineState(run)
  if (!kind || state === 'none') return null
  return {
    id: run.id,
    kind,
    state,
    title: commitTitle(run.head_commit?.message ?? run.display_title),
    branch: run.head_branch,
    author: run.actor?.login ?? null,
    release: kind === 'release' ? releaseOf(run) : null,
    startedAt: new Date(run.created_at).toISOString(),
    url: run.html_url,
    canRerun: state === 'failure' && (kind === 'check' || kind === 'build'),
  }
}

/** A push replaces the check of the push before it, so only the newest one of a branch counts. */
export function visibleActions(runs: GitHubActionRun[]): ControlRoomAction[] {
  const checked = new Set<string>()
  const actions = runs
    .map(actionOf)
    .filter((action) => action !== null)
    .filter((action) => {
      if (action.kind !== 'check') return true
      const branch = action.branch ?? ''
      if (checked.has(branch)) return false
      checked.add(branch)
      return true
    })
  const waiting = actions.filter((action) => action.state === 'waiting')
  return [...waiting, ...actions.filter((action) => action.state !== 'waiting')].slice(0, SHOWN)
}

export function createActions(github: GitHubClient, now: () => Date) {
  let cached: { at: number; response: Promise<ControlRoomActionsResponse> } | null = null

  async function read(): Promise<ControlRoomActionsResponse> {
    const actions = visibleActions(await github.recentRuns())
    return { actions, checkedAt: now().toISOString() }
  }

  /** The run, when it is one the page follows. */
  async function find(id: number): Promise<ControlRoomAction> {
    const run = await github.run(id)
    const action = run && actionOf(run)
    if (!action) throw new ApiHttpError(404, 'NOT_FOUND', 'There is no such run')
    return action
  }

  return {
    find,
    forget: () => {
      cached = null
    },
    list(): Promise<ControlRoomActionsResponse> {
      const at = now().getTime()
      if (cached && at - cached.at < CACHE_MS) return cached.response
      const next = { at, response: read() }
      cached = next
      next.response.catch(() => {
        if (cached === next) cached = null
      })
      return next.response
    },

    async jobs(id: number): Promise<ControlRoomJobs> {
      await find(id)
      const jobs = await github.jobs(id)
      return jobs.map((job) => ({
        name: job.name,
        state: pipelineState(job),
        url: job.html_url,
        steps: (job.steps ?? []).map((step) => ({ name: step.name, state: pipelineState(step) })),
      }))
    },

    async rerun(id: number): Promise<void> {
      if (!(await find(id)).canRerun) {
        throw new ApiHttpError(409, 'ACTION_NOT_RERUNNABLE', 'This run cannot be run again here')
      }
      await github.rerunFailed(id)
      cached = null
    },
  }
}
