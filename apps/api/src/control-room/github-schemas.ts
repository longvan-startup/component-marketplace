/** The parts of GitHub's answers the Control Room reads. */
import { z } from 'zod'

export const runSchema = z.object({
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

export const actionRunSchema = runSchema.extend({
  path: z.string(),
  head_branch: z.string().nullable(),
  actor: z.object({ login: z.string() }).nullable(),
})
export type GitHubActionRun = z.infer<typeof actionRunSchema>

export const artifactsSchema = z.object({
  artifacts: z.array(z.object({ name: z.string(), expired: z.boolean() })),
})
export const jobsSchema = z.object({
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
export const compareSchema = z.object({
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
export const directorySchema = z.array(z.object({ name: z.string(), type: z.string() }))
export const pendingDeploymentsSchema = z.array(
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
export const userSchema = z.object({ login: z.string() })
export const permissionSchema = z.object({
  permission: z.string(),
  user: z.object({ id: z.number() }).nullable(),
})
export type GitHubComparison = z.infer<typeof compareSchema>
