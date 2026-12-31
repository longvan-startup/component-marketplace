/**
 * Approving a waiting release or database update. GitHub's required reviewers stay the
 * rule: only a person on that list can approve here, and never as part of a release.
 */
import type { ApprovalResponse, ControlRoomAction } from '@marketplace/shared'
import { ApiHttpError } from '../errors'
import type { GitHubClient } from './github'
import type { GitHubPendingDeployment } from './github-schemas'

/** Whether every waiting environment lists this person. */
const isReviewer = (pending: GitHubPendingDeployment[], accountId: string): boolean =>
  pending.every(({ reviewers }) =>
    reviewers.some(({ type, reviewer }) => type === 'User' && String(reviewer.id) === accountId),
  )

const notSetUp = () =>
  new ApiHttpError(409, 'APPROVAL_NOT_SET_UP', 'The GitHub App may not approve')

export function createApproval(
  github: GitHubClient,
  findAction: (id: number) => Promise<ControlRoomAction>,
) {
  async function waitingOf(id: number): Promise<GitHubPendingDeployment[]> {
    const { state, kind } = await findAction(id)
    const approvable = state === 'waiting' && (kind === 'release' || kind === 'database')
    const pending = approvable ? await github.pendingDeployments(id) : []
    if (pending.length > 0) return pending
    throw new ApiHttpError(409, 'APPROVAL_NOT_WAITING', 'This run does not wait for approval')
  }

  return {
    async read(id: number, accountId: string): Promise<ApprovalResponse> {
      const pending = await waitingOf(id)
      let status: ApprovalResponse['status'] = 'allowed'
      if (!isReviewer(pending, accountId)) status = 'not-reviewer'
      else if (!pending.every((entry) => entry.current_user_can_approve)) status = 'not-set-up'
      const names = pending.flatMap(({ reviewers }) =>
        reviewers.map(({ reviewer }) => reviewer.login ?? reviewer.name ?? ''),
      )
      return { status, reviewers: [...new Set(names.filter(Boolean))] }
    },

    /** GitHub records the person themselves as the reviewer. */
    async approve(id: number, accountId: string): Promise<void> {
      const pending = await waitingOf(id)
      if (!isReviewer(pending, accountId)) {
        throw new ApiHttpError(403, 'APPROVER_REQUIRED', 'Not a required reviewer')
      }
      if (!pending.every((entry) => entry.current_user_can_approve)) throw notSetUp()
      try {
        await github.approve(
          id,
          pending.map(({ environment }) => environment.id),
          'Approved in the Control Room',
        )
      } catch (error) {
        const refused = error instanceof ApiHttpError && error.code === 'GITHUB_APP_NOT_ALLOWED'
        throw refused ? notSetUp() : error
      }
    },
  }
}
