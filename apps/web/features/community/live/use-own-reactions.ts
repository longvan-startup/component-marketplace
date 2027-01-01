'use client'

import type { ReactionKind } from '@marketplace/shared'
import { type Counted, type OwnReactions, withOwnReaction, withReaction } from '@marketplace/shared'
/**
 * What the signed-in user reacted with, shared by the feed and the open thread.
 * Without it a reload forgets the reactions, and the next press only repeats one.
 */
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { useEffect, useSyncExternalStore } from 'react'
import { fetchOwnReactions, reactToThreadLive } from '../community-api'

const NONE: OwnReactions = {}
let owner: string | null = null
let own: OwnReactions = NONE
const listeners = new Set<() => void>()

function publish(next: OwnReactions) {
  own = next
  for (const listener of listeners) listener()
}

async function loadFor(userId: string | null): Promise<void> {
  if (userId === owner) return
  owner = userId
  publish(NONE)
  if (!userId) return
  try {
    const saved = await fetchOwnReactions()
    // The user may have changed, or reacted to something, while this was loading.
    if (owner === userId) publish({ ...saved, ...own })
  } catch {
    if (owner === userId) owner = null
  }
}

const sending = new Set<string>()

/** Shows the reaction at once and puts it back when the API says no, then throws.
 *  A second press while the first is on its way does nothing. */
export async function sendReaction(
  threadId: string,
  kind: ReactionKind | null,
  update: (change: <T extends Counted>(thread: T) => T) => void,
): Promise<void> {
  if (sending.has(threadId)) return
  sending.add(threadId)
  const before = own[threadId]
  publish(withOwnReaction(own, threadId, kind))
  update((thread) => withReaction(thread, before, kind))
  try {
    const { upvoteCount, reactionCounts } = await reactToThreadLive(threadId, kind)
    update((thread) => ({ ...thread, upvoteCount, reactionCounts }))
  } catch (error) {
    publish(withOwnReaction(own, threadId, before ?? null))
    update((thread) => withReaction(thread, kind ?? undefined, before ?? null))
    throw error
  } finally {
    sending.delete(threadId)
  }
}

export function useOwnReactions(enabled: boolean): OwnReactions {
  const { user } = useNavSession()
  const userId = user?.id ?? null
  useEffect(() => {
    if (enabled) void loadFor(userId)
  }, [enabled, userId])
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => own,
    () => NONE,
  )
}
