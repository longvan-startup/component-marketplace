'use client'

/**
 * Editorial hairline discussion row for the Community Forum feed. Supports live
 * upvote toggles, category/idea/solved badges, and deep links to linked catalog
 * components without card clutter.
 */
import Link from 'next/link'
import type { ForumIdeaStatus, ThreadDetail } from '../../../features/community/community-types'
import { useLocale, useMessages } from '../../../i18n/client'

const IDEA_TONE: Record<ForumIdeaStatus, string> = {
  planned: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300',
  in_progress: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300',
  released: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  rejected: 'border-border bg-muted text-muted-foreground',
}

export function formatShortDate(iso: string, locale: 'vi' | 'en'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function ThreadRow({
  thread,
  upvoted,
  onToggleUpvote,
}: {
  thread: ThreadDetail
  upvoted: boolean
  onToggleUpvote: (id: string) => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const authorName = thread.author?.name ?? m.deletedAuthor

  return (
    <article
      data-thread-row={thread.slug}
      className="group flex items-start gap-3.5 py-5 transition-colors sm:gap-5"
    >
      <button
        type="button"
        data-thread-upvote={thread.id}
        aria-pressed={upvoted}
        aria-label={m.upvoteLabel(thread.upvoteCount)}
        onClick={() => onToggleUpvote(thread.id)}
        className={`mt-0.5 flex w-12 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border py-2 text-xs font-semibold tabular-nums transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          upvoted
            ? 'border-primary/50 bg-primary/14 text-primary'
            : 'border-border/80 bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground'
        }`}
      >
        <svg
          aria-hidden="true"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
        <span>{thread.upvoteCount}</span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          {thread.isPinned ? (
            <span className="rounded-full border border-primary/35 bg-primary/12 px-2 py-0.5 font-mono uppercase tracking-wider text-primary">
              {m.badges.pinned}
            </span>
          ) : null}
          <span className="rounded-full border border-border/80 bg-muted/60 px-2 py-0.5 text-muted-foreground">
            {m.categories[thread.categorySlug]}
          </span>
          {thread.acceptedReplyId ? (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-600 dark:text-emerald-300">
              {m.badges.solved}
            </span>
          ) : null}
          {thread.ideaStatus ? (
            <span className={`rounded-full border px-2 py-0.5 ${IDEA_TONE[thread.ideaStatus]}`}>
              {m.ideaStatus[thread.ideaStatus]}
            </span>
          ) : null}
          {thread.componentSlug ? (
            <Link
              href={`/components?open=${encodeURIComponent(thread.componentSlug)}`}
              className="rounded-full border border-border/80 bg-card px-2 py-0.5 font-mono text-[10.5px] text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
            >
              {thread.componentSlug}
            </Link>
          ) : null}
        </div>

        <Link
          href={`/community/threads/${thread.id}`}
          className="text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-lg"
        >
          {thread.title}
        </Link>

        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{thread.excerpt}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
            {authorName}
            {thread.author?.badge ? (
              <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] uppercase text-primary">
                {m.badges[thread.author.badge]}
              </span>
            ) : null}
          </span>
          <span className="tabular-nums">{m.repliesCount(thread.replyCount)}</span>
          <span className="tabular-nums">{formatShortDate(thread.lastActivityAt, locale)}</span>
        </div>
      </div>
    </article>
  )
}
