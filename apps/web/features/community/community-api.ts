/**
 * Live HTTP adapter for the Community Forum REST API (`/community/*`, PR #434).
 * Every response is validated against the shared Zod contracts from
 * `@marketplace/shared`, and mutating endpoints forward the Better Auth cookie.
 */

import type { OwnReactions } from '@marketplace/shared'
import {
  type CommunityAttachment,
  type CreateReplyRequest,
  type CreateThreadRequest,
  FORUM_LIMITS,
  type ForumCategorySlug,
  type ForumReply,
  type ForumSort,
  likedThreadsResponseSchema,
  type ReactionKind,
  replyListResponseSchema,
  replySchema,
  type ThreadDetail,
  type ThreadDetailResponse,
  type ThreadListResponse,
  type ThreadReactionResponse,
  threadDetailResponseSchema,
  threadListResponseSchema,
  threadReactionResponseSchema,
  threadSchema,
  uploadAttachmentResponseSchema,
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

const MAX_REPLY_PAGES = 10

/** The detail holds the first page of replies. This adds the pages after it. */
async function withLaterReplies(
  threadId: string,
  first: ForumReply[],
  options: ForumApiOptions,
): Promise<ForumReply[]> {
  const replies = [...first]
  if (replies.length < FORUM_LIMITS.defaultInitialReplies) return replies
  try {
    for (let page = 2; page <= MAX_REPLY_PAGES; page += 1) {
      const path = `/community/threads/${encodeURIComponent(threadId)}/replies?page=${page}`
      const next = replyListResponseSchema.parse(await apiFetchJson<unknown>(path, options))
      replies.push(...next.items)
      if (next.items.length === 0 || replies.length >= next.total) break
    }
  } catch {
    // The thread is still readable with the replies that did load.
  }
  return replies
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
    const detail = threadDetailResponseSchema.parse(raw)
    return { ...detail, replies: await withLaterReplies(threadId, detail.replies, options) }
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

/** Sets or changes a reaction; null takes it back. */
export async function reactToThreadLive(
  threadId: string,
  kind: ReactionKind | null,
  options: ForumApiOptions = {},
): Promise<ThreadReactionResponse> {
  const raw = await apiMutateJson<unknown>(
    `/community/threads/${encodeURIComponent(threadId)}/reactions`,
    { kind },
    { ...options, method: kind ? 'POST' : 'DELETE', credentials: 'include' },
  )
  return threadReactionResponseSchema.parse(raw)
}

/** What the signed-in user reacted with, per thread. */
export async function fetchOwnReactions(options: ForumApiOptions = {}): Promise<OwnReactions> {
  const raw = await apiFetchJson<unknown>('/community/reactions', {
    ...options,
    credentials: 'include',
  })
  const { threadIds, reactions } = likedThreadsResponseSchema.parse(raw)
  const known = reactions ?? threadIds.map((threadId) => ({ threadId, kind: 'like' as const }))
  return Object.fromEntries(known.map(({ threadId, kind }) => [threadId, kind]))
}

/** Sends one picture. It belongs to nothing until its id goes out with a post. */
export async function uploadPictureLive(
  picture: Blob,
  options: ForumApiOptions = {},
): Promise<CommunityAttachment> {
  const raw = await apiMutateJson<unknown>('/community/media', picture, {
    ...options,
    timeoutMs: 60_000,
  })
  return uploadAttachmentResponseSchema.parse(raw).attachment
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
