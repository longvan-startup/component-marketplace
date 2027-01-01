'use client'

/** One post in the feed: title, two lines of it, then who, where and when. */
import type { ReactionKind } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import type { ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { ForumIcon } from '../hub/community-icons'
import { ReactionButton } from '../reactions/reaction-button'
import { formatShortDate } from '../server/community-motion'

export function ThreadRow({
  thread,
  reaction,
  groupLabel,
  showTopic,
  onReact,
  onOpenGroup,
  onSelect,
}: {
  thread: ThreadSummary
  reaction: ReactionKind | undefined
  /** Name of the component group, left out inside that group. */
  groupLabel?: string
  showTopic: boolean
  onReact: (id: string, kind: ReactionKind | null) => void
  onOpenGroup: (slug: string) => void
  onSelect: (id: string) => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const slug = thread.componentSlug
  const pictures = thread.attachments ?? []
  const [cover] = pictures

  return (
    <article data-thread-row={thread.slug} className="flex flex-col py-5">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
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
        </div>
        {cover ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onSelect(thread.id)}
            className="relative size-18 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-muted"
          >
            {/* biome-ignore lint/performance/noImgElement: uploads are already shrunk, and come from the API host */}
            <img src={cover.url} alt="" loading="lazy" className="size-full object-cover" />
            {pictures.length > 1 ? (
              <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 text-xs font-medium leading-5 text-white">
                +{pictures.length - 1}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>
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
        <ReactionButton
          count={thread.upvoteCount}
          reaction={reaction}
          onReact={(kind) => onReact(thread.id, kind)}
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
