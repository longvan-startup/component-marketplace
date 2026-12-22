import {
  type ChatChannel,
  type ChatMessage,
  chatChannelListResponseSchema,
  chatMessageListResponseSchema,
  chatMessageSchema,
  createChatMessageSchema,
  markChatReadSchema,
  type PublicAuthor,
  type ThreadDetail,
  type ThreadSummary,
  threadDetailResponseSchema,
  threadListResponseSchema,
} from '@marketplace/shared'

import type {
  MobileAuthor,
  MobileChatChannel,
  MobileChatMessage,
  MobileThread,
} from './community-types'

function mapAuthor(author: PublicAuthor | null): MobileAuthor {
  if (!author) return { id: 'deleted-user', name: 'Deleted user' }
  return { id: author.id, name: author.name, badge: author.badge }
}

export function mapThreadSummary(summary: ThreadSummary): MobileThread {
  return {
    id: summary.id,
    title: summary.title,
    excerpt: summary.excerpt,
    body: summary.excerpt,
    categorySlug: summary.categorySlug,
    author: mapAuthor(summary.author),
    componentSlug: summary.componentSlug,
    tags: summary.tags,
    ideaStatus: summary.ideaStatus,
    isSolved: Boolean(summary.acceptedReplyId),
    isPinned: summary.isPinned,
    upvoteCount: summary.upvoteCount,
    viewerUpvoted: false,
    createdAt: summary.createdAt,
    replies: [],
  }
}

export function mapChatChannel(channel: ChatChannel): MobileChatChannel {
  return {
    id: channel.id,
    slug: channel.slug,
    displayName: channel.displayName,
    description: channel.description,
    unreadCount: channel.unreadCount ?? 0,
    onlineCount: channel.onlineCount,
  }
}

export function mapChatMessage(msg: ChatMessage): MobileChatMessage {
  return {
    id: msg.id,
    channelId: msg.channelId,
    seq: msg.seq,
    author: mapAuthor(msg.author),
    body: msg.isDeleted ? '[deleted]' : msg.body,
    linkedComponentSlug: msg.linkedComponentSlug ?? undefined,
    createdAt: msg.createdAt,
    isDeleted: msg.isDeleted,
  }
}

export async function fetchForumThreads(
  apiBaseUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MobileThread[]> {
  const res = await fetchImpl(`${apiBaseUrl}/community/threads?pageSize=24`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Forum list failed (${res.status})`)
  const parsed = threadListResponseSchema.parse(await res.json())
  return parsed.items.map(mapThreadSummary)
}

export async function fetchForumThreadDetail(
  apiBaseUrl: string,
  threadId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MobileThread> {
  const res = await fetchImpl(`${apiBaseUrl}/community/threads/${threadId}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Thread detail failed (${res.status})`)
  const parsed = threadDetailResponseSchema.parse(await res.json())
  const t: ThreadDetail = parsed.thread
  return {
    ...mapThreadSummary(t),
    body: t.body,
    replies: parsed.replies.map((reply) => ({
      id: reply.id,
      threadId: reply.threadId,
      author: mapAuthor(reply.author),
      body: reply.isDeleted ? '[deleted]' : reply.body,
      createdAt: reply.createdAt,
      isAccepted: t.acceptedReplyId === reply.id,
    })),
  }
}

export async function fetchChatChannels(
  apiBaseUrl: string,
  token: string | null = null,
  fetchImpl: typeof fetch = fetch,
): Promise<MobileChatChannel[]> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetchImpl(`${apiBaseUrl}/chat/channels`, { headers })
  if (!res.ok) throw new Error(`Chat channels failed (${res.status})`)
  return chatChannelListResponseSchema.parse(await res.json()).items.map(mapChatChannel)
}

export async function fetchChatMessages(
  apiBaseUrl: string,
  channelId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MobileChatMessage[]> {
  const res = await fetchImpl(`${apiBaseUrl}/chat/channels/${channelId}/messages?limit=50`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Chat messages failed (${res.status})`)
  return chatMessageListResponseSchema.parse(await res.json()).items.map(mapChatMessage)
}

export async function postChatMessage(
  apiBaseUrl: string,
  channelId: string,
  body: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MobileChatMessage> {
  const payload = createChatMessageSchema.parse({
    body,
    clientMessageId: `mob-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
  })
  const res = await fetchImpl(`${apiBaseUrl}/chat/channels/${channelId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Chat send failed (${res.status})`)
  return mapChatMessage(chatMessageSchema.parse(await res.json()))
}

export async function markChatRead(
  apiBaseUrl: string,
  channelId: string,
  lastReadSeq: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const payload = markChatReadSchema.parse({ lastReadSeq })
  const res = await fetchImpl(`${apiBaseUrl}/chat/channels/${channelId}/read`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  return res.ok
}
