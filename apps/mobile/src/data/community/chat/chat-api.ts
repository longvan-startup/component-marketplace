/** Chat calls. Every reply is checked against the shared contracts. */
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

import { type ApiOptions, apiGet, apiMutate } from '../../http/api-client'
import { uuid } from '../../uuid'
import { bySeq } from './chat-messages'

const channelPath = (id: string) => `/chat/channels/${encodeURIComponent(id)}`

export async function fetchChannels(options: ApiOptions): Promise<ChatChannel[]> {
  return chatChannelListResponseSchema.parse(await apiGet('/chat/channels', options)).items
}

export async function fetchMessages(
  channelId: string,
  options: ApiOptions,
): Promise<ChatMessageListResponse> {
  const raw = await apiGet(`${channelPath(channelId)}/messages`, options)
  const page = chatMessageListResponseSchema.parse(raw)
  return { hasMore: page.hasMore, items: [...page.items].sort(bySeq) }
}

export async function sendMessage(
  channelId: string,
  input: CreateChatMessageRequest,
  options: ApiOptions,
): Promise<ChatMessage> {
  const raw = await apiMutate(
    `${channelPath(channelId)}/messages`,
    { ...input, clientMessageId: input.clientMessageId ?? uuid() },
    options,
  )
  if (!raw || typeof raw !== 'object' || !('message' in raw)) {
    throw new Error('expected "message" in the reply')
  }
  return chatMessageSchema.parse(raw.message)
}

export async function markRead(
  channelId: string,
  lastReadSeq: string,
  options: ApiOptions,
): Promise<void> {
  const raw = await apiMutate(`${channelPath(channelId)}/read`, { lastReadSeq }, options)
  chatReadStateResponseSchema.parse(raw)
}
