'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
/** One post in the feed: title, two lines of it, then who, where and when. */
import type { ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { ForumIcon } from '../hub/community-icons'
import { formatShortDate } from '../server/community-motion'
import { UpvoteButton } from './upvote-button'

export function ThreadRow({
  thread,
  upvoted,
  groupLabel,
  showTopic,
  onToggleUpvote,
  onOpenGroup,
  onSelect,
}: {
  thread: ThreadSummary
  upvoted: boolean
  /** Name of the component group, left out inside that group. */
  groupLabel?: string
  showTopic: boolean
  onToggleUpvote: (id: string) => void
  onOpenGroup: (slug: string) => void
  onSelect: (id: string) => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const slug = thread.componentSlug

  return (
    <article data-thread-row={thread.slug} className="flex flex-col py-5">
      <h2 className="text-base font-semibold leading-snug tracking-tight text-foreground">
        <button
          type="button"
          onClick={() => onSelect(thread.id)}
          className="cursor-pointer wrap-anywhere text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {thread.title}
        </button>
      </h2>
      <p className="mt-1 line-clamp-2 wrap-anywhere text-sm leading-6 text-muted-foreground">
        {thread.excerpt}
      </p>
      <div className="mt-2 flex items-center gap-5">
        <p className="flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-0.5 text-xs leading-5 text-muted-foreground">
          {thread.isPinned ? (
            <span className="font-medium text-foreground">{m.badges.pinned}</span>
          ) : null}
          <span>{thread.author?.name ?? m.deletedAuthor}</span>
          {slug && groupLabel ? (
            <button
              type="button"
              onClick={() => onOpenGroup(slug)}
              className="cursor-pointer transition-colors hover:text-foreground hover:underline"
            >
              {groupLabel}
            </button>
          ) : showTopic ? (
            <span>{m.categories[thread.categorySlug]}</span>
          ) : null}
          <span className="tabular-nums">{formatShortDate(thread.lastActivityAt, locale)}</span>
          {thread.acceptedReplyId ? (
            <span className="text-emerald-700 dark:text-emerald-400">{m.badges.solved}</span>
          ) : null}
          {thread.ideaStatus ? <span>{m.ideaStatus[thread.ideaStatus]}</span> : null}
        </p>
        <UpvoteButton
          count={thread.upvoteCount}
          upvoted={upvoted}
          onToggle={() => onToggleUpvote(thread.id)}
        />
        <button
          type="button"
          aria-label={m.repliesCount(thread.replyCount)}
          onClick={() => onSelect(thread.id)}
          className="-mx-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm tabular-nums text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ForumIcon size={15} />
          {thread.replyCount}
        </button>
      </div>
    </article>
  )
}
