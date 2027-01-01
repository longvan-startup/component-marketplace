/** Pure readings of GitHub Actions data. No request is made here. */
import {
  type ControlRoomCommit,
  type ControlRoomRun,
  type PipelineState,
  type ReleaseTarget,
  releaseTargetSchema,
} from '@marketplace/shared'
import type { GitHubComparison, GitHubJob, GitHubRun } from './github-schemas'

export function pipelineState(run: { status: string | null; conclusion: string | null }) {
  const { status, conclusion } = run
  let state: PipelineState = 'running'
  if (status === 'completed') {
    if (conclusion === 'success') state = 'success'
    else if (conclusion === 'cancelled') state = 'cancelled'
    else if (conclusion === 'skipped' || conclusion === 'neutral') state = 'none'
    else state = 'failure'
  } else if (status === 'waiting' || status === 'action_required') state = 'waiting'
  else if (status === 'queued' || status === 'requested' || status === 'pending') state = 'queued'
  return state
}

export function isActive(state: PipelineState): boolean {
  return state === 'queued' || state === 'waiting' || state === 'running'
}

/** Release runs name what they ship: `Production release - <target> - <sha>`. */
export function releaseOf(run: GitHubRun): { target: ReleaseTarget; sha: string } | null {
  const match = /^Production release - (\S+) - ([a-f0-9]{40})$/.exec(run.display_title)
  const target = releaseTargetSchema.safeParse(match?.[1])
  return match?.[2] && target.success ? { target: target.data, sha: match[2] } : null
}

/**
 * The release that put the live version up. Dispatching a commit that has shipped before
 * succeeds without promoting anything, so only the first success of each commit counts.
 */
export function liveRelease(runs: GitHubRun[]): GitHubRun | null {
  const firstByTitle = new Map<string, GitHubRun>()
  for (const run of runs) {
    if (pipelineState(run) !== 'success') continue
    const known = firstByTitle.get(run.display_title)
    if (!known || run.created_at < known.created_at) firstByTitle.set(run.display_title, run)
  }
  const newestFirst = [...firstByTitle.values()].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )
  return newestFirst[0] ?? null
}

export function releaseRun(run: GitHubRun, sha: string, jobs: GitHubJob[]): ControlRoomRun {
  return {
    id: run.id,
    sha,
    state: pipelineState(run),
    url: run.html_url,
    startedAt: toIso(run.created_at),
    steps: jobs
      .flatMap((job) => job.steps ?? [])
      .map((step) => ({ name: step.name, state: pipelineState(step) })),
  }
}

export interface StagedBuild {
  target: ReleaseTarget
  sha: string
  deploymentId: string
  host: string
}

/** Reads `staged.<target>.<sha>.<deployment id>.<host>`, the artifact name cd.yml writes. */
export function parseStagedArtifact(name: string): StagedBuild | null {
  const match =
    /^staged\.([a-z-]+)\.([a-f0-9]{40})\.(dpl_[A-Za-z0-9_-]+)\.([a-z0-9-]+\.vercel\.app)$/.exec(
      name,
    )
  const target = releaseTargetSchema.safeParse(match?.[1])
  if (!match?.[2] || !match[3] || !match[4] || !target.success) return null
  return { target: target.data, sha: match[2], deploymentId: match[3], host: match[4] }
}

const firstLine = (message: string) => message.split('\n', 1)[0] ?? ''
/** The first line, or for a merged pull request its title, which GitHub puts below. */
export function commitTitle(message: string): string {
  const lines = message.split('\n').filter((line) => line.trim() !== '')
  return (message.startsWith('Merge pull request ') && lines[1]) || firstLine(message)
}
const toIso = (date: string) => new Date(date).toISOString()

export function commitOfRun(run: GitHubRun): ControlRoomCommit {
  return {
    sha: run.head_sha,
    title: commitTitle(run.head_commit?.message ?? ''),
    author: run.head_commit?.author?.name ?? null,
    committedAt: run.head_commit ? toIso(run.head_commit.timestamp) : null,
  }
}

export const MIGRATIONS_FOLDER = 'packages/db/drizzle'
/** GitHub lists at most this many changed files and does not say when it left some out. */
const MAX_COMPARED_FILES = 300

export const mayMissFiles = ({ files }: GitHubComparison): boolean =>
  (files?.length ?? 0) >= MAX_COMPARED_FILES

/** The migrations of `head` that `base` does not have, from the file names in both. */
export function addedMigrations(base: string[], head: string[]): string[] {
  const known = new Set(base)
  return head.filter((name) => name.endsWith('.sql') && !known.has(name))
}

/** What a comparison adds, newest first, and the database migrations among it. */
export function pendingOf(comparison: GitHubComparison) {
  // A merge repeats the commits it brings, under a branch name nobody needs to read.
  const commits = comparison.commits.filter(({ commit }) => !commit.message.startsWith('Merge '))
  return {
    commits: commits
      .map(({ sha, commit }) => ({
        sha,
        title: firstLine(commit.message),
        author: commit.author?.name ?? null,
        committedAt: commit.author ? toIso(commit.author.date) : null,
      }))
      .reverse(),
    total: comparison.total_commits - (comparison.commits.length - commits.length),
    migrations: (comparison.files ?? [])
      .filter((file) => file.status === 'added')
      .flatMap(({ filename }) => /^packages\/db\/drizzle\/([^/]+\.sql)$/.exec(filename)?.[1] ?? []),
  }
}
