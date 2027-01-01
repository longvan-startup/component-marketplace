/**
 * Pure Live Chat state helpers (channel lookup, BIGINT decimal-seq ordering, message append).
 */
import { SEED_CHANNELS } from '../../mocks/community-chat'
import type { CommunityState } from './community-store'
import type { ChatChannel, ChatMessage, PublicAuthor } from './community-types'

const ZERO = BigInt(0)
const ONE = BigInt(1)

export function listChatChannels(): readonly ChatChannel[] {
  return SEED_CHANNELS
}

export function compareChatSeq(a: string, b: string): number {
  const diff = BigInt(a) - BigInt(b)
  return diff < ZERO ? -1 : diff > ZERO ? 1 : 0
}

export function messagesForChannel(
  messages: readonly ChatMessage[],
  channelId: string,
): ChatMessage[] {
  return messages
    .filter((m) => m.channelId === channelId)
    .sort((a, b) => compareChatSeq(a.seq, b.seq))
}

export function appendChatMessage(
  state: CommunityState,
  input: Pick<ChatMessage, 'channelId' | 'body' | 'linkedComponentSlug' | 'attachments'> & {
    author: PublicAuthor
  },
): { state: CommunityState; message: ChatMessage } {
  const existing = messagesForChannel(state.messages, input.channelId)
  const lastSeq = existing.length ? BigInt(existing[existing.length - 1]?.seq ?? '0') : ZERO
  const message: ChatMessage = {
    id: crypto.randomUUID(),
    channelId: input.channelId,
    seq: String(lastSeq + ONE),
    author: input.author,
    body: input.body.trim().slice(0, 2000),
    linkedComponentSlug: input.linkedComponentSlug,
    attachments: input.attachments,
    createdAt: new Date().toISOString(),
    isDeleted: false,
  }
  return { message, state: { ...state, messages: [...state.messages, message] } }
}
