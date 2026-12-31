/**
 * Approving a waiting release or database update. GitHub's required reviewers stay the
 * rule: only a person on that list can approve here, and never as part of a release.
 */
import type { ApprovalResponse, ControlRoomAction } from '@marketplace/shared'
import { ApiHttpError } from '../errors'
import type { GitHubClient, GitHubPendingDeployment } from './github'

/** The login of the person when every waiting environment lists them, or null. */
export function reviewerLogin(
  pending: GitHubPendingDeployment[],
  accountIds: readonly string[],
): string | null {
  const logins = pending.map(
    ({ reviewers }) =>
      reviewers.find(
        ({ type, reviewer }) => type === 'User' && accountIds.includes(String(reviewer.id)),
      )?.reviewer.login,
  )
  return logins.every(Boolean) ? (logins[0] ?? null) : null
}

const notSetUp = () =>
  new ApiHttpError(409, 'APPROVAL_NOT_SET_UP', 'The release token may not approve')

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
    async read(id: number, accountIds: readonly string[]): Promise<ApprovalResponse> {
      const pending = await waitingOf(id)
      let status: ApprovalResponse['status'] = 'allowed'
      if (!reviewerLogin(pending, accountIds)) status = 'not-reviewer'
      else if (!pending.every((entry) => entry.current_user_can_approve)) status = 'not-set-up'
      const names = pending.flatMap(({ reviewers }) =>
        reviewers.map(({ reviewer }) => reviewer.login ?? reviewer.name ?? ''),
      )
      return { status, reviewers: [...new Set(names.filter(Boolean))] }
    },

    /** GitHub records the token's owner, so the comment names who pressed the button. */
    async approve(id: number, accountIds: readonly string[]): Promise<void> {
      const pending = await waitingOf(id)
      const login = reviewerLogin(pending, accountIds)
      if (!login) throw new ApiHttpError(403, 'APPROVER_REQUIRED', 'Not a required reviewer')
      if (!pending.every((entry) => entry.current_user_can_approve)) throw notSetUp()
      try {
        await github.approve(
          id,
          pending.map(({ environment }) => environment.id),
          `Approved by ${login} in the Control Room`,
        )
      } catch (error) {
        const refused = error instanceof ApiHttpError && error.code === 'GITHUB_REFUSED'
        throw refused ? notSetUp() : error
      }
    },
  }
}
