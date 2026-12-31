/**
 * Live HTTP adapter for the Community Live Chat REST API (`/chat/*`, PR #435).
 * Parses every response with `@marketplace/shared` Zod schemas and compares
 * BIGINT sequence numbers via `BigInt(seq)`.
 */
import {
  type ChatChannel,
  type ChatMessage,
  type ChatMessageListResponse,
  type CreateChatMessageRequest,
  chatChannelListResponseSchema,
  chatMessageListResponseSchema,
  chatMessageSchema,
  chatReadStateResponseSchema,
} from '@marketplace/shared'
import { apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import { compareChatSeq } from './community-chat-store'

function unwrapMessage(raw: unknown): ChatMessage {
  if (!raw || typeof raw !== 'object' || !('message' in raw)) {
    throw new Error('Expected "message" in chat response payload')
  }
  return chatMessageSchema.parse((raw as { message: unknown }).message)
}

export interface ChatApiOptions {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  internalApiUrl?: string
  runtime?: 'browser' | 'server'
}

export async function fetchChatChannels(options: ChatApiOptions = {}): Promise<ChatChannel[]> {
  const raw = await apiFetchJson<unknown>('/chat/channels', {
    ...options,
    credentials: 'include',
  })
  return chatChannelListResponseSchema.parse(raw).items
}

export async function fetchChatMessages(
  channelId: string,
  params: { beforeSeq?: string; afterSeq?: string; limit?: number } = {},
  options: ChatApiOptions = {},
): Promise<ChatMessageListResponse> {
  const qs = new URLSearchParams()
  if (params.beforeSeq) qs.set('beforeSeq', params.beforeSeq)
  if (params.afterSeq) qs.set('afterSeq', params.afterSeq)
  if (params.limit) qs.set('limit', String(params.limit))
  const suffix = qs.toString()
  const path = `/chat/channels/${encodeURIComponent(channelId)}/messages${suffix ? `?${suffix}` : ''}`
  const raw = await apiFetchJson<unknown>(path, options)
  const parsed = chatMessageListResponseSchema.parse(raw)
  return {
    hasMore: parsed.hasMore,
    items: [...parsed.items].sort((a, b) => compareChatSeq(a.seq, b.seq)),
  }
}

export async function sendChatMessageLive(
  channelId: string,
  input: CreateChatMessageRequest,
  options: ChatApiOptions = {},
): Promise<ChatMessage> {
  const raw = await apiMutateJson<unknown>(
    `/chat/channels/${encodeURIComponent(channelId)}/messages`,
    {
      ...input,
      clientMessageId: input.clientMessageId ?? crypto.randomUUID(),
    },
    { ...options, method: 'POST', credentials: 'include' },
  )
  return unwrapMessage(raw)
}

export async function markChatReadLive(
  channelId: string,
  lastReadSeq: string,
  options: ChatApiOptions = {},
): Promise<void> {
  const raw = await apiMutateJson<unknown>(
    `/chat/channels/${encodeURIComponent(channelId)}/read`,
    { lastReadSeq },
    { ...options, method: 'POST', credentials: 'include' },
  )
  chatReadStateResponseSchema.parse(raw)
}

/** Merges an incoming/sent message by id (deduped) and sorts ascending by `BigInt(seq)`. */
export function mergeChatMessage(
  existing: readonly ChatMessage[],
  incoming: ChatMessage,
): ChatMessage[] {
  const idx = existing.findIndex((m) => m.id === incoming.id)
  if (idx >= 0) {
    const next = [...existing]
    next[idx] = incoming
    return next.sort((a, b) => compareChatSeq(a.seq, b.seq))
  }
  return [...existing, incoming].sort((a, b) => compareChatSeq(a.seq, b.seq))
}

/** True when the newest page starts after everything loaded, so messages are missing between. */
export function hasMessageGap(
  existing: readonly ChatMessage[],
  latest: readonly ChatMessage[],
): boolean {
  const known = existing.at(-1)
  const first = latest[0]
  return Boolean(known && first && compareChatSeq(known.seq, first.seq) < 0)
}

/** Applies a `message.deleted` tombstone event in-place without breaking ordering. */
export function applyChatDeletion(
  existing: readonly ChatMessage[],
  messageId: string,
): ChatMessage[] {
  return existing.map((m) => (m.id === messageId ? { ...m, body: '', isDeleted: true } : m))
}
