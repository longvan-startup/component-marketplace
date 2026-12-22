/**
 * Pure Live Chat state helpers (channel lookup, decimal-seq ordering, message append).
 */
import { SEED_CHANNELS } from '../../mocks/community-chat'
import type { CommunityState } from './community-store'
import type { ChatChannel, ChatMessage, PublicAuthor } from './community-types'

export function listChatChannels(): readonly ChatChannel[] {
  return SEED_CHANNELS
}

export function messagesForChannel(
  messages: readonly ChatMessage[],
  channelId: string,
): ChatMessage[] {
  return messages
    .filter((m) => m.channelId === channelId)
    .sort((a, b) => Number(a.seq) - Number(b.seq))
}

export function appendChatMessage(
  state: CommunityState,
  input: { channelId: string; body: string; author: PublicAuthor; linkedComponentSlug?: string },
): { state: CommunityState; message: ChatMessage } {
  const existing = messagesForChannel(state.messages, input.channelId)
  const lastSeq = existing.length ? Number(existing[existing.length - 1]?.seq ?? 0) : 0
  const message: ChatMessage = {
    id: crypto.randomUUID(),
    channelId: input.channelId,
    seq: String(lastSeq + 1),
    author: input.author,
    body: input.body.trim().slice(0, 2000),
    linkedComponentSlug: input.linkedComponentSlug,
    createdAt: new Date().toISOString(),
    isDeleted: false,
  }
  return { message, state: { ...state, messages: [...state.messages, message] } }
}
