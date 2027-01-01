/** Reads the release state from GitHub Actions and starts `release.yml` (#572). */
import {
  type ControlRoomResponse,
  type ControlRoomTarget,
  RELEASE_TARGETS,
  type ReleaseTarget,
  type StartReleaseRequest,
} from '@marketplace/shared'
import { ApiHttpError } from '../errors'
import { createRepositoryAccess } from './access'
import { createActions } from './actions'
import { createApproval } from './approval'
import type { GitHubClient } from './github'
import type { GitHubComparison, GitHubRun } from './github-schemas'
import {
  addedMigrations,
  commitOfRun,
  isActive,
  liveRelease,
  MIGRATIONS_FOLDER,
  mayMissFiles,
  parseStagedArtifact,
  pendingOf,
  pipelineState,
  releaseOf,
  releaseRun,
  type StagedBuild,
} from './runs'

/** GitHub allows 5,000 calls an hour; several open tabs share one reading. */
const CACHE_MS = 10_000
/** How many builds of `main` to look through for one that is ready. */
const BUILDS_READ = 4
const NOTHING_PENDING = { commits: [], total: 0, migrations: [] }

type Overview = {
  response: Omit<ControlRoomResponse, 'viewer'>
  builds: Map<ReleaseTarget, StagedBuild>
}

export interface ControlRoomOptions {
  github: GitHubClient
  /** Vercel's "Protection Bypass for Automation" secret of each project, when set. */
  previewSecrets: Partial<Record<ReleaseTarget, string>>
  now: () => Date
}

export function createControlRoom({ github, previewSecrets, now }: ControlRoomOptions) {
  let cached: { at: number; overview: Promise<Overview> } | null = null

  /** The newest staged build of each target. The ID is the one CD preparation recorded. */
  async function stagedBuilds(cdRuns: GitHubRun[]): Promise<Map<ReleaseTarget, StagedBuild>> {
    const finished = cdRuns
      .filter((run) => run.status === 'completed' && run.conclusion !== 'skipped')
      .slice(0, BUILDS_READ)
    const names = await Promise.all(finished.map((run) => github.artifactNames(run.id)))
    const builds = new Map<ReleaseTarget, StagedBuild>()
    for (const build of names.flat().map(parseStagedArtifact)) {
      if (build && !builds.has(build.target)) builds.set(build.target, build)
    }
    return builds
  }

  async function pendingBetween(comparison: GitHubComparison, base: string, head: string) {
    const pending = pendingOf(comparison)
    if (!mayMissFiles(comparison)) return pending
    const [before, after] = await Promise.all(
      [base, head].map((sha) => github.fileNames(MIGRATIONS_FOLDER, sha)),
    )
    return { ...pending, migrations: addedMigrations(before ?? [], after ?? []) }
  }

  async function readTarget(
    target: ReleaseTarget,
    releaseRuns: GitHubRun[],
    build: StagedBuild | undefined,
    mainSha: string | undefined,
  ): Promise<ControlRoomTarget> {
    const runs = releaseRuns.filter((run) => releaseOf(run)?.target === target)
    const live = liveRelease(runs)
    const liveSha = live && releaseOf(live)?.sha
    const latest = runs[0]
    const latestSha = latest && releaseOf(latest)?.sha
    const comparing = liveSha && build && build.sha !== liveSha
    const [comparison, jobs] = await Promise.all([
      comparing ? github.compare(liveSha, build.sha) : null,
      latest ? github.jobs(latest.id) : [],
    ])
    const state = latest ? pipelineState(latest) : 'none'
    const newer = build && (comparison ? comparison.status === 'ahead' : !liveSha)
    const failed = newer && latestSha === build.sha && !isActive(state) && state !== 'success'

    const canPreview = Boolean(newer && previewSecrets[target])

    let action: ControlRoomTarget['action'] = 'no-build'
    if (isActive(state)) action = 'in-progress'
    else if (failed) action = 'retry'
    else if (newer) action = 'release'
    else if (build || (liveSha && liveSha === mainSha)) action = 'up-to-date'

    return {
      target,
      live:
        live && liveSha
          ? {
              sha: liveSha,
              releasedAt: new Date(live.updated_at).toISOString(),
              url: live.html_url,
            }
          : null,
      candidate: build ? { sha: build.sha, deploymentId: build.deploymentId, canPreview } : null,
      pending:
        comparison && newer && liveSha
          ? await pendingBetween(comparison, liveSha, build.sha)
          : NOTHING_PENDING,
      run: latest && latestSha ? releaseRun(latest, latestSha, jobs) : null,
      retryRunId: failed && latest ? latest.id : null,
      action,
    }
  }

  async function read(): Promise<Overview> {
    const [releaseRuns, ciRuns, cdRuns] = await Promise.all([
      github.runs('release.yml', 'event=workflow_dispatch&per_page=60'),
      github.runs('ci.yml', 'branch=main&event=push&per_page=1'),
      github.runs('cd.yml', 'event=workflow_run&per_page=12'),
    ])
    const builds = await stagedBuilds(cdRuns)
    const targets = await Promise.all(
      RELEASE_TARGETS.map((target) =>
        readTarget(target, releaseRuns, builds.get(target), ciRuns[0]?.head_sha),
      ),
    )
    const ci = ciRuns[0]
    const cd = ci && cdRuns.find((run) => run.head_sha === ci.head_sha)
    return {
      builds,
      response: {
        repositoryUrl: github.repositoryUrl,
        main: ci
          ? {
              ...commitOfRun(ci),
              ci: pipelineState(ci),
              build: cd ? pipelineState(cd) : 'none',
              url: ci.html_url,
            }
          : null,
        targets,
        checkedAt: now().toISOString(),
      },
    }
  }

  function overview(fresh = false): Promise<Overview> {
    const at = now().getTime()
    if (!fresh && cached && at - cached.at < CACHE_MS) return cached.overview
    const next = { at, overview: read() }
    cached = next
    next.overview.catch(() => {
      if (cached === next) cached = null
    })
    return next.overview
  }

  const actions = createActions(github, now)
  const approval = createApproval(github, actions.find)

  return {
    allows: createRepositoryAccess(github, now),
    actions,
    approval,
    /** After an approval the next reading must come from GitHub. */
    forget(): void {
      cached = null
      actions.forget()
    },
    overview: async () => (await overview()).response,

    /** The staged build with Vercel's bypass, or null when there is nothing to preview. */
    async previewUrl(target: ReleaseTarget): Promise<string | null> {
      const build = (await overview()).builds.get(target)
      const secret = previewSecrets[target]
      if (!build || !secret) return null
      const url = new URL(`https://${build.host}/`)
      url.searchParams.set('x-vercel-protection-bypass', secret)
      url.searchParams.set('x-vercel-set-bypass-cookie', 'true')
      return url.href
    },

    /** Checks everything again on fresh data, then dispatches the release workflow. */
    async start({ target, sha, retryRunId }: StartReleaseRequest): Promise<void> {
      const { response, builds } = await overview(true)
      const state = response.targets.find((entry) => entry.target === target)
      const build = builds.get(target)
      if (state?.action === 'in-progress') {
        throw new ApiHttpError(409, 'RELEASE_IN_PROGRESS', 'A release is already running')
      }
      if (!state || !build || build.sha !== sha) {
        throw new ApiHttpError(409, 'RELEASE_CANDIDATE_CHANGED', 'A newer build replaced this one')
      }
      if (state.action === 'up-to-date') {
        throw new ApiHttpError(409, 'RELEASE_UP_TO_DATE', 'This version is already live')
      }
      if (state.retryRunId !== (retryRunId ?? null)) {
        throw new ApiHttpError(409, 'RELEASE_RETRY_REQUIRED', 'Confirm the failed release first')
      }
      cached = null
      await github.dispatch('release.yml', {
        target,
        target_sha: sha,
        vercel_deployment_id: build.deploymentId,
        ...(retryRunId ? { retry_failed_run_id: String(retryRunId) } : {}),
      })
    },
  }
}

export type ControlRoom = ReturnType<typeof createControlRoom>
