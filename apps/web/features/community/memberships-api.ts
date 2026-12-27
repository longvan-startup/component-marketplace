/**
 * Live HTTP adapter for joined component community groups (`/community/memberships`, issue #439 §3).
 * Validates responses against `@marketplace/shared` and forwards session cookies.
 */
import {
  type JoinedComponentMutationResponse,
  type JoinedComponentsResponse,
  joinedComponentMutationResponseSchema,
  joinedComponentsResponseSchema,
} from '@marketplace/shared'
import { apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'

export interface MembershipsApiOptions {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  runtime?: 'browser' | 'server'
}

export async function fetchJoinedComponentSlugs(
  options: MembershipsApiOptions = {},
): Promise<JoinedComponentsResponse> {
  const raw = await apiFetchJson<unknown>('/community/memberships', {
    credentials: 'include',
    ...options,
  })
  return joinedComponentsResponseSchema.parse(raw)
}

export async function setJoinedComponentSlug(
  slug: string,
  joined: boolean,
  options: MembershipsApiOptions = {},
): Promise<JoinedComponentMutationResponse> {
  const raw = await apiMutateJson<unknown>(
    `/community/memberships/${encodeURIComponent(slug)}`,
    undefined,
    {
      method: joined ? 'PUT' : 'DELETE',
      credentials: 'include',
      ...options,
    },
  )
  return joinedComponentMutationResponseSchema.parse(raw)
}
