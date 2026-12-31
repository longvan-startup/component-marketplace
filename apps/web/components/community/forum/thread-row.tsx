'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Tactile Reddit-style editorial feed card with cursor-tracking spotlight,
 * GSAP spring-pop Upvote & Join feedback, component medallion, and pinned glow.
 */
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { ForumIdeaStatus, ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { ForumIcon, HeartIcon } from '../hub/community-icons'
import {
  animateSpringPop,
  animateUpvotePop,
  formatShortDate,
  slugInitials,
  trackCardSpotlight,
} from '../server/community-motion'

export { formatShortDate }

const IDEA_TONE: Record<ForumIdeaStatus, string> = {
  planned: 'border-sky-500/35 bg-sky-500/12 text-sky-600',
  in_progress: 'border-amber-500/35 bg-amber-500/12 text-amber-600',
  released: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-600',
  rejected: 'border-border bg-muted text-muted-foreground',
}
const PILL =
  'relative z-10 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-muted/55 px-3 text-xs font-medium text-foreground transition-[border-color,background-color,transform] duration-150 hover:border-primary/45 hover:bg-muted active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
const TITLE =
  'relative z-10 wrap-anywhere text-[17px] font-semibold leading-snug tracking-[-0.018em] text-foreground transition-colors group-hover:text-primary sm:text-[18px]'

interface ThreadRowProps {
  thread: ThreadSummary
  upvoted: boolean
  joined?: boolean
  onToggleUpvote: (id: string) => void
  onToggleJoin?: (slug: string) => void
  onOpenCommunity?: (slug: string) => void
  onSelect?: (id: string) => void
}

export function ThreadRow(p: ThreadRowProps) {
  const m = useMessages().community
  const locale = useLocale()
  const [copied, setCopied] = useState(false)
  const cardRef = useRef<HTMLElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const { thread } = p
  const slug = thread.componentSlug

  useGsapScope(cardRef, ({ gsap }) => {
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
    <article
      ref={cardRef}
      data-thread-row={thread.slug}
      onPointerMove={(e) => trackCardSpotlight(cardRef, e)}
      className={`group relative flex flex-col gap-3 overflow-hidden rounded-2xl border p-4 transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 sm:p-5 ${
        thread.isPinned
          ? 'border-primary/40 bg-card shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--color-primary)_48%,transparent)] hover:border-primary/60'
          : 'border-border/75 bg-card/80 hover:border-primary/45 hover:bg-card hover:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.5)]'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 [background:radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_srgb,var(--color-primary)_11%,transparent),transparent_70%)]"
      />
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className={`grid size-6 shrink-0 place-items-center rounded-lg border font-mono text-[9.5px] font-bold transition-transform duration-200 group-hover:scale-105 ${
              slug
                ? 'border-primary/35 bg-primary/14 text-primary'
                : 'border-border/80 bg-muted text-foreground'
            }`}
          >
            {slugInitials(slug)}
          </span>
          {slug && p.onOpenCommunity ? (
            <button
              type="button"
              onClick={() => p.onOpenCommunity?.(slug)}
              className="cursor-pointer font-mono text-xs font-semibold text-foreground transition-colors hover:text-primary"
            >
              c/{slug}
            </button>
          ) : (
            <span className="font-mono text-xs font-semibold text-foreground">
              {slug ? `c/${slug}` : 'c/luva-ui'}
            </span>
          )}
          <span className="text-muted-foreground/60">·</span>
          <span className="text-muted-foreground">{thread.author?.name ?? m.deletedAuthor}</span>
          <span className="text-muted-foreground/60">·</span>
          <span className="tabular-nums text-muted-foreground">
            {formatShortDate(thread.lastActivityAt, locale)}
          </span>
          <span className="rounded-md border border-border/80 bg-muted/60 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {m.categories[thread.categorySlug]}
          </span>
          {thread.acceptedReplyId ? (
            <span className="rounded-md border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-medium text-emerald-600">
              {m.badges.solved}
            </span>
          ) : null}
          {thread.ideaStatus ? (
            <span
              className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${IDEA_TONE[thread.ideaStatus]}`}
            >
              {m.ideaStatus[thread.ideaStatus]}
            </span>
          ) : null}
        </div>
        {slug && p.onToggleJoin ? (
          <button
            type="button"
            aria-pressed={Boolean(p.joined)}
            onClick={(e) => {
              p.onToggleJoin?.(slug)
              animateSpringPop(gsapRef.current, e.currentTarget)
            }}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              p.joined
                ? 'border border-border/85 bg-muted text-foreground hover:border-rose-500/45 hover:text-rose-500'
                : 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90'
            }`}
          >
            {p.joined ? m.hub.joinedAction : m.hub.joinAction}
          </button>
        ) : null}
      </div>

      {p.onSelect ? (
        <button
          type="button"
          onClick={() => p.onSelect?.(thread.id)}
          className={`cursor-pointer text-left ${TITLE}`}
        >
          {thread.title}
        </button>
      ) : (
        <Link href={`/community/threads/${thread.id}`} className={TITLE}>
          {thread.title}
        </Link>
      )}
      <p className="relative z-10 max-w-[68ch] wrap-anywhere line-clamp-3 text-sm leading-6 text-muted-foreground">
        {thread.excerpt}
      </p>
      <div className="relative z-10 flex flex-wrap items-center gap-2 pt-0.5">
        <button
          type="button"
          data-thread-upvote={thread.id}
          aria-pressed={p.upvoted}
          aria-label={m.upvoteLabel(thread.upvoteCount)}
          onClick={(e) => {
            p.onToggleUpvote(thread.id)
            animateUpvotePop(gsapRef.current, e.currentTarget)
          }}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold tabular-nums transition-[border-color,background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            p.upvoted
              ? 'border-rose-500/50 bg-rose-500/14 text-rose-500 shadow-[0_0_16px_-4px_rgba(244,63,94,0.45)]'
              : 'border-border/80 bg-muted/55 text-foreground hover:border-rose-500/40 hover:text-rose-500'
          }`}
        >
          <HeartIcon size={13} filled={p.upvoted} />
          <span>{thread.upvoteCount}</span>
        </button>
        <button
          type="button"
          onClick={() => p.onSelect?.(thread.id)}
          className={`${PILL} tabular-nums`}
        >
          <ForumIcon size={13} />
          <span>{thread.replyCount}</span>
        </button>
        <button type="button" onClick={() => void handleShare()} className={PILL}>
          <span>{copied ? m.hub.sharedAction : m.hub.shareAction}</span>
        </button>
      </div>
    </article>
  )
}
