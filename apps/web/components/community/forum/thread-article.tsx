'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Reddit-style thread detail article: community header (`c/<slug>` + author +
 * Join community CTA), full readable body, tags, and bottom Upvote/Replies/Share
 * pill bar.
 */
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { ThreadDetail } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { HeartIcon } from '../hub/community-icons'
import { animateUpvotePop } from '../server/community-motion'
import { formatShortDate } from './thread-row'

export function ThreadArticle({
  thread,
  replyCount,
  upvoted,
  joined,
  onUpvote,
  onToggleJoin,
  onOpenCommunity,
  onBack,
}: {
  thread: ThreadDetail
  replyCount?: number
  upvoted: boolean
  joined?: boolean
  onUpvote: () => void
  onToggleJoin?: (slug: string) => void
  onOpenCommunity?: (slug: string) => void
  onBack?: () => void
}) {
  const m = useMessages().community
  const locale = useLocale()
  const [copied, setCopied] = useState(false)
  const artRef = useRef<HTMLElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const slug = thread.componentSlug
  const shownReplies = replyCount ?? thread.replyCount

  useGsapScope(artRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/community/threads/${thread.id}`,
      )
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <article ref={artRef} className="flex flex-col gap-4 border-b border-border/80 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={m.hub.backToList}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border/80 bg-muted/60 text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          ) : null}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {slug && onOpenCommunity ? (
                <button
                  type="button"
                  onClick={() => onOpenCommunity(slug)}
                  className="cursor-pointer font-mono font-semibold text-foreground hover:text-primary"
                >
                  c/{slug}
                </button>
              ) : (
                <span className="font-mono font-semibold text-foreground">
                  {slug ? `c/${slug}` : 'c/luva-ui'}
                </span>
              )}
              <span className="text-muted-foreground">·</span>
              <span className="tabular-nums text-muted-foreground">
                {formatShortDate(thread.createdAt, locale)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {thread.author?.name ?? m.deletedAuthor}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {slug && onToggleJoin ? (
            <button
              type="button"
              aria-pressed={Boolean(joined)}
              onClick={() => onToggleJoin(slug)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                joined
                  ? 'border border-border/85 bg-muted text-foreground hover:border-rose-500/40 hover:text-rose-500'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              {joined ? m.hub.joinedAction : m.hub.joinAction}
            </button>
          ) : null}
          {slug ? (
            <Link
              href={`/components?open=${encodeURIComponent(slug)}`}
              className="rounded-full border border-border/80 bg-card px-3 py-1.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary"
            >
              {m.openComponent}
            </Link>
          ) : null}
        </div>
      </div>

      <h1 className="wrap-anywhere text-2xl font-bold leading-tight tracking-[-0.022em] text-foreground sm:text-[28px]">
        {thread.title}
      </h1>

      <p className="max-w-[68ch] whitespace-pre-line wrap-anywhere text-[15px] leading-7 text-foreground/92">
        {thread.body}
      </p>

      {thread.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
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

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          data-detail-upvote=""
          aria-pressed={upvoted}
          aria-label={m.upvoteLabel(thread.upvoteCount)}
          onClick={(e) => {
            onUpvote()
            animateUpvotePop(gsapRef.current, e.currentTarget)
          }}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold tabular-nums transition-colors ${
            upvoted
              ? 'border-rose-500/50 bg-rose-500/14 text-rose-500 shadow-[0_0_16px_-4px_rgba(244,63,94,0.45)]'
              : 'border-border/80 bg-muted/55 text-foreground hover:border-rose-500/40 hover:text-rose-500'
          }`}
        >
          <HeartIcon size={13} filled={upvoted} />
          <span>{thread.upvoteCount}</span>
        </button>

        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/55 px-3 text-xs font-medium tabular-nums text-foreground">
          {m.repliesCount(shownReplies)}
        </span>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-muted/55 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
        >
          {copied ? m.hub.sharedAction : m.hub.shareAction}
        </button>
      </div>
    </article>
  )
}
