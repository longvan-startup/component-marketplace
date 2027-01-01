/** Forum calls. Every reply is checked against the shared contracts. */
import {
  type CreateReplyRequest,
  type CreateThreadRequest,
  type ForumCategorySlug,
  type ForumReply,
  type ForumSort,
  likedThreadsResponseSchema,
  type OwnReactions,
  type ReactionKind,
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

import { ApiClientError, type ApiOptions, apiGet, apiMutate } from '../../http/api-client'

export interface ThreadListParams {
  category?: ForumCategorySlug | 'all'
  componentSlug?: string
  q?: string
  sort?: ForumSort
  page?: number
  pageSize?: number
}

export function threadsPath(params: ThreadListParams = {}): string {
  const query = new URLSearchParams()
  if (params.category && params.category !== 'all') query.set('category', params.category)
  if (params.componentSlug?.trim()) query.set('componentSlug', params.componentSlug.trim())
  if (params.q?.trim()) query.set('q', params.q.trim())
  if (params.sort) query.set('sort', params.sort)
  if (params.page && params.page > 1) query.set('page', String(params.page))
  if (params.pageSize) query.set('pageSize', String(params.pageSize))
  const suffix = query.toString()
  return suffix ? `/community/threads?${suffix}` : '/community/threads'
}

const threadPath = (id: string) => `/community/threads/${encodeURIComponent(id)}`

function field(raw: unknown, key: string): unknown {
  if (!raw || typeof raw !== 'object' || !(key in raw)) {
    throw new Error(`expected "${key}" in the reply`)
  }
  return (raw as Record<string, unknown>)[key]
}

export async function fetchThreads(
  params: ThreadListParams,
  options: ApiOptions,
): Promise<ThreadListResponse> {
  return threadListResponseSchema.parse(await apiGet(threadsPath(params), options))
}

/** null when the thread does not exist. */
export async function fetchThread(
  id: string,
  options: ApiOptions,
): Promise<ThreadDetailResponse | null> {
  try {
    return threadDetailResponseSchema.parse(await apiGet(threadPath(id), options))
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) return null
    throw error
  }
}

export async function createThread(
  input: CreateThreadRequest,
  options: ApiOptions,
): Promise<ThreadDetail> {
  return threadSchema.parse(field(await apiMutate('/community/threads', input, options), 'thread'))
}

export async function createReply(
  threadId: string,
  input: CreateReplyRequest,
  options: ApiOptions,
): Promise<ForumReply> {
  const raw = await apiMutate(`${threadPath(threadId)}/replies`, input, options)
  return replySchema.parse(field(raw, 'reply'))
}

/** Sets or changes a reaction; null takes it back. */
export async function reactToThread(
  threadId: string,
  kind: ReactionKind | null,
  options: ApiOptions,
): Promise<ThreadReactionResponse> {
  const raw = await apiMutate(
    `${threadPath(threadId)}/reactions`,
    { kind },
    { ...options, method: kind ? 'POST' : 'DELETE' },
  )
  return threadReactionResponseSchema.parse(raw)
}

/** What the signed-in user reacted with, per thread. */
export async function fetchOwnReactions(options: ApiOptions): Promise<OwnReactions> {
  const raw = await apiGet('/community/reactions', options)
  const { threadIds, reactions } = likedThreadsResponseSchema.parse(raw)
  const known = reactions ?? threadIds.map((threadId) => ({ threadId, kind: 'like' as const }))
  return Object.fromEntries(known.map(({ threadId, kind }) => [threadId, kind]))
}

export async function setAcceptedReply(
  threadId: string,
  replyId: string | null,
  options: ApiOptions,
): Promise<ThreadDetail> {
  const raw = await apiMutate(
    threadPath(threadId),
    { acceptedReplyId: replyId },
    { ...options, method: 'PATCH' },
  )
  return threadSchema.parse(field(raw, 'thread'))
}

/** "gsap, web-audio" → ["gsap", "web-audio"] */
export function parseTagInput(raw: string): string[] {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}
