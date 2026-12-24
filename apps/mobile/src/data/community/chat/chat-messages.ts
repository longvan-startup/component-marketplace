/** Message lists: order by server sequence, merge, delete and grouping. */
import type { ChatMessage } from '../types'

/** `seq` is a BIGINT sent as text. */
export function compareSeq(a: string, b: string): number {
  const diff = BigInt(a) - BigInt(b)
  return diff < 0 ? -1 : diff > 0 ? 1 : 0
}

export const bySeq = (a: ChatMessage, b: ChatMessage) => compareSeq(a.seq, b.seq)

/** Adds a message, or replaces the copy that is already there. */
export function mergeMessage(list: readonly ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  return [...list.filter((message) => message.id !== incoming.id), incoming].sort(bySeq)
}

/** Keeps the row as a tombstone so the order does not change. */
export function applyDeletion(list: readonly ChatMessage[], id: string): ChatMessage[] {
  return list.map((message) =>
    message.id === id ? { ...message, body: '', isDeleted: true } : message,
  )
}

export function messagesOf(list: readonly ChatMessage[], channelId: string): ChatMessage[] {
  return list.filter((message) => message.channelId === channelId).sort(bySeq)
}

const GROUP_WINDOW_MS = 5 * 60 * 1000

/** Same author within five minutes: the row drops its avatar and name. */
export function isFollowUp(previous: ChatMessage | undefined, current: ChatMessage): boolean {
  if (!previous || previous.isDeleted || current.isDeleted) return false
  if (!previous.author?.id || previous.author.id !== current.author?.id) return false
  const delta = Date.parse(current.createdAt) - Date.parse(previous.createdAt)
  return delta >= 0 && delta <= GROUP_WINDOW_MS
}
