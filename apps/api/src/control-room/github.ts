/**
 * The few GitHub calls of the Control Room. The token stays here: it is sent only to
 * api.github.com and never reaches an error message, a log line or a response.
 */
import { z } from 'zod'
import { ApiHttpError } from '../errors'

const REQUEST_TIMEOUT_MS = 10_000

const runSchema = z.object({
  id: z.number(),
  head_sha: z.string(),
  display_title: z.string(),
  status: z.string().nullable(),
  conclusion: z.string().nullable(),
  html_url: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  head_commit: z
    .object({
      message: z.string(),
      timestamp: z.string(),
      author: z.object({ name: z.string() }).nullable(),
    })
    .nullable(),
})
export type GitHubRun = z.infer<typeof runSchema>

const actionRunSchema = runSchema.extend({
  path: z.string(),
  head_branch: z.string().nullable(),
  actor: z.object({ login: z.string() }).nullable(),
})
export type GitHubActionRun = z.infer<typeof actionRunSchema>

const artifactsSchema = z.object({
  artifacts: z.array(z.object({ name: z.string(), expired: z.boolean() })),
})
const jobsSchema = z.object({
  jobs: z.array(
    z.object({
      name: z.string(),
      status: z.string(),
      conclusion: z.string().nullable(),
      html_url: z.string().nullable(),
      steps: z
        .array(
          z.object({
            name: z.string(),
            status: z.string(),
            conclusion: z.string().nullable(),
          }),
        )
        .optional(),
    }),
  ),
})
export type GitHubJob = z.infer<typeof jobsSchema>['jobs'][number]
const compareSchema = z.object({
  status: z.enum(['identical', 'ahead', 'behind', 'diverged']),
  total_commits: z.number(),
  commits: z.array(
    z.object({
      sha: z.string(),
      commit: z.object({
        message: z.string(),
        author: z.object({ name: z.string(), date: z.string() }).nullable(),
      }),
    }),
  ),
  files: z.array(z.object({ filename: z.string(), status: z.string() })).optional(),
})
const pendingDeploymentsSchema = z.array(
  z.object({
    environment: z.object({ id: z.number() }),
    current_user_can_approve: z.boolean(),
    reviewers: z.array(
      z.object({
        type: z.string(),
        /** A team has a name instead of a login. */
        reviewer: z.object({
          id: z.number(),
          login: z.string().optional(),
          name: z.string().nullish(),
        }),
      }),
    ),
  }),
)
export type GitHubPendingDeployment = z.infer<typeof pendingDeploymentsSchema>[number]
const userSchema = z.object({ login: z.string() })
const permissionSchema = z.object({
  permission: z.string(),
  user: z.object({ id: z.number() }).nullable(),
})
export type GitHubComparison = z.infer<typeof compareSchema>

export type GitHubClient = ReturnType<typeof createGitHubClient>

export function createGitHubClient(config: {
  token: string
  repository: string
  fetchImpl?: typeof fetch
}) {
  const { token, repository, fetchImpl = fetch } = config
  const repo = `/repos/${repository}`

  async function call(
    path: string,
    body?: unknown,
    options: { mayBeMissing?: boolean } = {},
  ): Promise<Response> {
    let response: Response
    try {
      response = await fetchImpl(`https://api.github.com${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'User-Agent': 'control-room',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch {
      throw new ApiHttpError(502, 'GITHUB_UNAVAILABLE', 'GitHub did not answer')
    }
    if (response.ok || (options.mayBeMissing && response.status === 404)) return response
    if (response.status === 401 || response.status === 403) {
      throw new ApiHttpError(502, 'GITHUB_REFUSED', 'GitHub refused the release token')
    }
    throw new ApiHttpError(502, 'GITHUB_UNAVAILABLE', `GitHub answered ${response.status}`)
  }

  async function parse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
    const parsed = schema.safeParse(await response.json().catch(() => null))
    if (parsed.success) return parsed.data
    throw new ApiHttpError(502, 'GITHUB_UNAVAILABLE', 'GitHub sent an unexpected answer')
  }

  const read = async <T>(path: string, schema: z.ZodType<T>): Promise<T> =>
    parse(await call(`${repo}${path}`), schema)

  /** Like `read` on any path, but null when GitHub does not know it. */
  async function find<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
    const response = await call(path, undefined, { mayBeMissing: true })
    return response.status === 404 ? null : parse(response, schema)
  }

  return {
    repositoryUrl: `https://github.com/${repository}`,
    /** Runs of one workflow file, newest first. */
    async runs(workflow: string, query: string): Promise<GitHubRun[]> {
      const schema = z.object({ workflow_runs: z.array(runSchema) })
      return (await read(`/actions/workflows/${workflow}/runs?${query}`, schema)).workflow_runs
    },
    /** Runs of every workflow and branch, newest first. */
    async recentRuns(): Promise<GitHubActionRun[]> {
      const schema = z.object({ workflow_runs: z.array(actionRunSchema) })
      return (await read('/actions/runs?per_page=60', schema)).workflow_runs
    },
    run: (runId: number) => find(`${repo}/actions/runs/${runId}`, actionRunSchema),
    async rerunFailed(runId: number): Promise<void> {
      await call(`${repo}/actions/runs/${runId}/rerun-failed-jobs`, {})
    },
    pendingDeployments: (runId: number) =>
      read(`/actions/runs/${runId}/pending_deployments`, pendingDeploymentsSchema),
    async approve(runId: number, environmentIds: number[], comment: string): Promise<void> {
      const body = { environment_ids: environmentIds, state: 'approved', comment }
      await call(`${repo}/actions/runs/${runId}/pending_deployments`, body)
    },
    async artifactNames(runId: number): Promise<string[]> {
      const { artifacts } = await read(
        `/actions/runs/${runId}/artifacts?per_page=30`,
        artifactsSchema,
      )
      return artifacts.filter((artifact) => !artifact.expired).map((artifact) => artifact.name)
    },
    jobs: async (runId: number) => (await read(`/actions/runs/${runId}/jobs`, jobsSchema)).jobs,
    compare: (base: string, head: string) =>
      read(`/compare/${base}...${head}?per_page=100`, compareSchema),
    /**
     * Permission on the repository of a GitHub account, by its numeric ID: a login can be
     * renamed and taken by someone else. Null when GitHub does not know the account.
     */
    async permissionOf(accountId: string): Promise<string | null> {
      if (!/^\d+$/.test(accountId)) return null
      const user = await find(`/user/${accountId}`, userSchema)
      if (!user) return null
      const path = `${repo}/collaborators/${encodeURIComponent(user.login)}/permission`
      const found = await find(path, permissionSchema)
      return found && String(found.user?.id) === accountId ? found.permission : null
    },
    async dispatch(workflow: string, inputs: Record<string, string>): Promise<void> {
      await call(`${repo}/actions/workflows/${workflow}/dispatches`, { ref: 'main', inputs })
    },
  }
}
