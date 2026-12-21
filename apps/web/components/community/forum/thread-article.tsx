'use client'

/**
 * Primary article header & body for a Forum thread detail page. Displays badges,
 * linked component jump pill, interactive upvote counter, body prose, and tags.
 */
import Link from 'next/link'
import type { ThreadDetail } from '../../../features/community/community-types'
import { useLocale, useMessages } from '../../../i18n/client'
import { formatShortDate } from './thread-row'

export function ThreadArticle({
  thread,
  upvoted,
  onUpvote,
}: {
  thread: ThreadDetail
  upvoted: boolean
  onUpvote: () => void
}) {
  const m = useMessages().community
  const locale = useLocale()

  return (
    <article className="flex flex-col gap-4 border-b border-border/80 pb-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-medium text-muted-foreground">
          {m.categories[thread.categorySlug]}
        </span>
        {thread.ideaStatus ? (
          <span className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            {m.ideaStatus[thread.ideaStatus]}
          </span>
        ) : null}
        {thread.releasedComponentSlug ? (
          <Link
            href={`/components?open=${encodeURIComponent(thread.releasedComponentSlug)}`}
            className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
          >
            {m.shippedAs(thread.releasedComponentSlug)}
          </Link>
        ) : null}
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {thread.title}
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-foreground">
            {thread.author?.name ?? m.deletedAuthor}
          </span>
          <span className="tabular-nums">{formatShortDate(thread.createdAt, locale)}</span>
          <span className="tabular-nums">{m.repliesCount(thread.replyCount)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {thread.componentSlug ? (
            <Link
              href={`/components?open=${encodeURIComponent(thread.componentSlug)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] font-medium text-foreground hover:border-primary/45 hover:text-primary"
            >
              {m.openComponent}: {thread.componentSlug}
            </Link>
          ) : null}
          <button
            type="button"
            data-detail-upvote=""
            aria-pressed={upvoted}
            onClick={onUpvote}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
              upvoted
                ? 'border-primary/50 bg-primary/14 text-primary'
                : 'border-border bg-card text-foreground hover:border-primary/35'
            }`}
          >
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m18 15-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {thread.upvoteCount}
          </button>
        </div>
      </div>

      <p className="whitespace-pre-line text-sm leading-7 text-foreground/90 sm:text-base">
        {thread.body}
      </p>

      {thread.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {thread.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  )
}
