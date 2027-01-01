/** Reactions on posts: what each one looks like and how the counts move. */
import type { ReactionCounts, ReactionKind } from '@marketplace/shared'
import type { CommunityState } from './community-store'
import type { ThreadSummary } from './community-types'

export const REACTION_EMOJI: Record<ReactionKind, string> = {
  like: '👍',
  love: '❤️',
  care: '🤗',
  haha: '😆',
  wow: '😮',
  sad: '😢',
  angry: '😡',
}

/** The reaction of this person per post. */
export type OwnReactions = Readonly<Record<string, ReactionKind>>

export type Counted = Pick<ThreadSummary, 'upvoteCount' | 'reactionCounts'>

/** An API from before reactions had kinds only sends the total: those were all likes. */
function countsOf({ upvoteCount, reactionCounts }: Counted): ReactionCounts {
  return reactionCounts ?? (upvoteCount > 0 ? { like: upvoteCount } : {})
}

/** The kinds people picked, the most picked first. */
export function topReactions(thread: Counted, limit = 3): ReactionKind[] {
  return (Object.entries(countsOf(thread)) as [ReactionKind, number][])
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([kind]) => kind)
}

/** The same post after one person goes from one reaction to another. */
export function withReaction<T extends Counted>(
  thread: T,
  before: ReactionKind | undefined,
  after: ReactionKind | null,
): T {
  const counts = { ...countsOf(thread) }
  if (before) counts[before] = Math.max(0, (counts[before] ?? 0) - 1)
  if (after) counts[after] = (counts[after] ?? 0) + 1
  const change = (after ? 1 : 0) - (before ? 1 : 0)
  return {
    ...thread,
    upvoteCount: Math.max(0, thread.upvoteCount + change),
    reactionCounts: counts,
  }
}

export function withOwnReaction(
  own: OwnReactions,
  threadId: string,
  kind: ReactionKind | null,
): OwnReactions {
  const { [threadId]: _before, ...others } = own
  return kind ? { ...others, [threadId]: kind } : others
}

/** The same in the sample data, where the browser keeps everything. */
export function reactToThread(
  state: CommunityState,
  threadId: string,
  kind: ReactionKind | null,
): CommunityState {
  const before = state.reactions[threadId]
  const threads = state.threads.map((t) => (t.id === threadId ? withReaction(t, before, kind) : t))
  return { ...state, threads, reactions: withOwnReaction(state.reactions, threadId, kind) }
}
