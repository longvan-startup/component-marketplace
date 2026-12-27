/**
 * Live HTTP adapter for the Community Forum REST API (`/community/*`, PR #434).
 * Every response is validated against the shared Zod contracts from
 * `@marketplace/shared`, and mutating endpoints forward the Better Auth cookie.
 */
import {
  type CreateReplyRequest,
  type CreateThreadRequest,
  type ForumCategorySlug,
  type ForumReply,
  type ForumSort,
  replySchema,
  type ThreadDetail,
  type ThreadDetailResponse,
  type ThreadListResponse,
  type ThreadReactionResponse,
  threadDetailResponseSchema,
  threadListResponseSchema,
  threadReactionResponseSchema,
  threadSchema,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'

function unwrapRecordField(raw: unknown, key: string): unknown {
  if (!raw || typeof raw !== 'object' || !(key in raw)) {
    throw new Error(`Expected "${key}" in response payload`)
  }
  return (raw as Record<string, unknown>)[key]
}

export interface ForumApiOptions {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  internalApiUrl?: string
  runtime?: 'browser' | 'server'
}

export interface ForumListParams {
  category?: ForumCategorySlug | 'all'
  componentSlug?: string
  q?: string
  sort?: ForumSort
  page?: number
  pageSize?: number
}

export function buildForumThreadsPath(params: ForumListParams = {}): string {
  const qs = new URLSearchParams()
  if (params.category && params.category !== 'all') qs.set('category', params.category)
  if (params.componentSlug?.trim()) qs.set('componentSlug', params.componentSlug.trim())
  if (params.q?.trim()) qs.set('q', params.q.trim())
  if (params.sort) qs.set('sort', params.sort)
  if (params.page && params.page > 1) qs.set('page', String(params.page))
  if (params.pageSize) qs.set('pageSize', String(params.pageSize))
  const suffix = qs.toString()
  return suffix ? `/community/threads?${suffix}` : '/community/threads'
}

export async function fetchForumThreads(
  params: ForumListParams = {},
  options: ForumApiOptions = {},
): Promise<ThreadListResponse> {
  const raw = await apiFetchJson<unknown>(buildForumThreadsPath(params), options)
  return threadListResponseSchema.parse(raw)
}

export async function fetchForumThreadDetail(
  threadId: string,
  options: ForumApiOptions = {},
): Promise<ThreadDetailResponse | null> {
  try {
    const raw = await apiFetchJson<unknown>(
      `/community/threads/${encodeURIComponent(threadId)}`,
      options,
    )
    return threadDetailResponseSchema.parse(raw)
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) return null
    throw error
  }
}

export async function createForumThreadLive(
  input: CreateThreadRequest,
  options: ForumApiOptions = {},
): Promise<ThreadDetail> {
  const raw = await apiMutateJson<unknown>('/community/threads', input, {
    ...options,
    method: 'POST',
    credentials: 'include',
  })
  return threadSchema.parse(unwrapRecordField(raw, 'thread'))
}

export async function createForumReplyLive(
  threadId: string,
  input: CreateReplyRequest,
  options: ForumApiOptions = {},
): Promise<ForumReply> {
  const raw = await apiMutateJson<unknown>(
    `/community/threads/${encodeURIComponent(threadId)}/replies`,
    input,
    { ...options, method: 'POST', credentials: 'include' },
  )
  return replySchema.parse(unwrapRecordField(raw, 'reply'))
}

export async function toggleForumUpvoteLive(
  threadId: string,
  currentlyUpvoted: boolean,
  options: ForumApiOptions = {},
): Promise<ThreadReactionResponse> {
  const raw = await apiMutateJson<unknown>(
    `/community/threads/${encodeURIComponent(threadId)}/reactions`,
    {},
    {
      ...options,
      method: currentlyUpvoted ? 'DELETE' : 'POST',
      credentials: 'include',
    },
  )
  return threadReactionResponseSchema.parse(raw)
}

export async function setForumAcceptedReplyLive(
  threadId: string,
  replyId: string | null,
  options: ForumApiOptions = {},
): Promise<ThreadDetail> {
  const raw = await apiMutateJson<unknown>(
    `/community/threads/${encodeURIComponent(threadId)}`,
    { acceptedReplyId: replyId },
    { ...options, method: 'PATCH', credentials: 'include' },
  )
  return threadSchema.parse(unwrapRecordField(raw, 'thread'))
}

export function parseTagInput(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}
