'use client'

/**
 * Threads the signed-in user has liked, shared by the feed and the open thread.
 * Without it a reload forgets the likes, and the next press only repeats one.
 */
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { useEffect, useSyncExternalStore } from 'react'
import { fetchLikedThreadIds } from '../community-api'

const NONE: readonly string[] = []
let owner: string | null = null
let liked: readonly string[] = NONE
const listeners = new Set<() => void>()

function publish(next: readonly string[]) {
  liked = next
  for (const listener of listeners) listener()
}

async function loadFor(userId: string | null): Promise<void> {
  if (userId === owner) return
  owner = userId
  publish(NONE)
  if (!userId) return
  try {
    const ids = await fetchLikedThreadIds()
    // The user may have changed, or liked something, while this was loading.
    if (owner === userId) publish([...new Set([...liked, ...ids])])
  } catch {
    if (owner === userId) owner = null
  }
}

/** Records the answer of a like request. */
export function setThreadLiked(threadId: string, isLiked: boolean): void {
  const others = liked.filter((id) => id !== threadId)
  publish(isLiked ? [...others, threadId] : others)
}

export function useLikedThreads(enabled: boolean): readonly string[] {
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
    () => liked,
    () => NONE,
  )
}
