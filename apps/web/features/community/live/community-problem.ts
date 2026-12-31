/** Turns a failed Community request into something the page can say (never the raw error). */
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'

export type CommunityProblem =
  'signin' | 'forbidden' | 'gone' | 'invalid' | 'locked' | 'slow' | 'failed'

const BY_STATUS: Record<number, CommunityProblem> = {
  400: 'invalid',
  401: 'signin',
  403: 'forbidden',
  404: 'gone',
  409: 'locked',
  422: 'invalid',
  429: 'slow',
}

export function communityProblem(error: unknown): CommunityProblem {
  if (!(error instanceof ApiClientError)) return 'failed'
  return BY_STATUS[error.status] ?? 'failed'
}
