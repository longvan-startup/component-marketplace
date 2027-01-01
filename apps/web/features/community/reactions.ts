/** A reaction in the sample data, where the browser keeps everything. */
import { type ReactionKind, withOwnReaction, withReaction } from '@marketplace/shared'
import type { CommunityState } from './community-store'

export function reactToThread(
  state: CommunityState,
  threadId: string,
  kind: ReactionKind | null,
): CommunityState {
  const before = state.reactions[threadId]
  const threads = state.threads.map((t) => (t.id === threadId ? withReaction(t, before, kind) : t))
  return { ...state, threads, reactions: withOwnReaction(state.reactions, threadId, kind) }
}
