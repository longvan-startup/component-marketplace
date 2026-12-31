/** Contracts of the admin Control Room: what is live, what waits, and starting a release (#572). */
import { z } from 'zod'

/** The two things that ship on their own. Same values as the `target` input of release.yml. */
export const RELEASE_TARGETS = ['vercel-services', 'vercel-admin'] as const
export const releaseTargetSchema = z.enum(RELEASE_TARGETS)
export type ReleaseTarget = z.infer<typeof releaseTargetSchema>

const commitShaSchema = z.string().regex(/^[a-f0-9]{40}$/)

/** A GitHub Actions run reduced to one word. `waiting` means a person must approve it. */
export const pipelineStateSchema = z.enum([
  'none',
  'queued',
  'waiting',
  'running',
  'success',
  'failure',
  'cancelled',
])
export type PipelineState = z.infer<typeof pipelineStateSchema>

export const controlRoomCommitSchema = z.object({
  sha: commitShaSchema,
  /** First line of the commit message. */
  title: z.string(),
  author: z.string().nullable(),
  committedAt: z.iso.datetime().nullable(),
})
export type ControlRoomCommit = z.infer<typeof controlRoomCommitSchema>

export const controlRoomRunSchema = z.object({
  id: z.number().int().positive(),
  sha: commitShaSchema,
  state: pipelineStateSchema,
  url: z.url(),
  startedAt: z.iso.datetime(),
  /** Steps of the release job, in order. Empty while nothing has started. */
  steps: z.array(z.object({ name: z.string(), state: pipelineStateSchema })),
})
export type ControlRoomRun = z.infer<typeof controlRoomRunSchema>

export const controlRoomTargetSchema = z.object({
  target: releaseTargetSchema,
  live: z.object({ sha: commitShaSchema, releasedAt: z.iso.datetime(), url: z.url() }).nullable(),
  /** The newest build of `main` that is ready to go live. */
  candidate: z.object({ sha: commitShaSchema, canPreview: z.boolean() }).nullable(),
  /** What the candidate adds to the live version, newest first. */
  pending: z.object({
    commits: z.array(controlRoomCommitSchema),
    total: z.number().int().nonnegative(),
    migrations: z.array(z.string()),
  }),
  /** The latest release run of this target, whatever its result. */
  run: controlRoomRunSchema.nullable(),
  /** Set when the last release of this same candidate failed: releasing again must name it. */
  retryRunId: z.number().int().positive().nullable(),
  action: z.enum(['release', 'retry', 'up-to-date', 'in-progress', 'no-build']),
})
export type ControlRoomTarget = z.infer<typeof controlRoomTargetSchema>

export const controlRoomResponseSchema = z.object({
  /** The GitHub page of the repository, for links to commits and runs. */
  repositoryUrl: z.url(),
  /** The newest commit of `main` and how far its checks and build are. */
  main: controlRoomCommitSchema
    .extend({ ci: pipelineStateSchema, build: pipelineStateSchema, url: z.url() })
    .nullable(),
  targets: z.array(controlRoomTargetSchema),
  checkedAt: z.iso.datetime(),
})
export type ControlRoomResponse = z.infer<typeof controlRoomResponseSchema>

/** `sha` is the candidate the admin saw; the API refuses it when the candidate has moved on. */
export const startReleaseRequestSchema = z.strictObject({
  target: releaseTargetSchema,
  sha: commitShaSchema,
  retryRunId: z.number().int().positive().optional(),
})
export type StartReleaseRequest = z.infer<typeof startReleaseRequestSchema>

export const startReleaseResponseSchema = z.object({ status: z.literal('requested') })
