'use client'

/** The faces people picked most, and how many people reacted in all. */
import type { ThreadSummary } from '../../../features/community/community-types'
import { REACTION_EMOJI, topReactions } from '../../../features/community/reactions'
import { useMessages } from '../../../i18n/client'

export function ReactionSummary({ thread }: { thread: ThreadSummary }) {
  const m = useMessages().community.writing
  const kinds = topReactions(thread)
  if (kinds.length === 0) return null

  return (
    <p className="flex items-center gap-1.5 text-sm tabular-nums text-muted-foreground">
      <span aria-hidden="true" className="flex text-base leading-none">
        {kinds.map((kind) => (
          <span key={kind} className="not-first:-ml-1">
            {REACTION_EMOJI[kind]}
          </span>
        ))}
      </span>
      <span aria-hidden="true">{thread.upvoteCount}</span>
      <span className="sr-only">{m.reactionCount(thread.upvoteCount)}</span>
    </p>
  )
}
