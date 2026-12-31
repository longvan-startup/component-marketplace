'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * Editorial Forum Feed with paginated scroll-load and incremental GSAP entrance.
 */
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type {
  ForumCategorySlug,
  ForumSort,
  ThreadSummary,
} from '../../../features/community/community-types'
import type { CommunityProblem } from '../../../features/community/live/community-problem'
import { useMessages } from '../../../i18n/client'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { ThreadDetailClient } from '../forum/thread-detail-client'
import { ThreadRow } from '../forum/thread-row'
import { animateCardsEntrance, observeFeedLoadMore } from '../server/community-motion'
import { PlusIcon, SearchIcon } from './community-icons'
import { FeedLoadFailed, FeedLoadMore } from './feed-load-more'
import { ForumSortDock, ForumTagBar } from './forum-tag-bar'

interface ForumPaneProps {
  sourceMode: ApiMode
  threads: readonly ThreadSummary[]
  upvotedIds: readonly string[]
  loading: boolean
  loadingMore: boolean
  hasMore: boolean
  remainingCount: number
  loadFailed: boolean
  /** The next page failed; the threads already shown stay. */
  moreFailed: boolean
  problem: CommunityProblem | null
  category: ForumCategorySlug | 'all'
  query: string
  sort: ForumSort
  componentSlug: string
  scopedToComponent?: boolean
  selectedThreadId: string | null
  isJoined: (slug: string) => boolean
  onToggleJoin: (slug: string) => void
  onOpenCommunity: (slug: string) => void
  onCategory: (c: ForumCategorySlug | 'all') => void
  onQuery: (q: string) => void
  onSort: (s: ForumSort) => void
  onClearComponent: () => void
  onReload: () => void
  onLoadMore: () => void
  onToggleUpvote: (id: string) => void
  onSelectThread: (id: string | null) => void
  onThreadChange: (thread: ThreadSummary) => void
}

export function CommunityForumPane(p: ForumPaneProps) {
  const m = useMessages().community
  const listRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const prevKeyRef = useRef('')
  const prevCountRef = useRef(0)
  const loadMoreRef = useRef(p.onLoadMore)
  loadMoreRef.current = p.onLoadMore
  const newParams = new URLSearchParams()
  if (p.componentSlug) newParams.set('component', p.componentSlug)
  if (p.category !== 'all' && p.category !== 'announcements') newParams.set('category', p.category)
  const newHref = newParams.size ? `/community/new?${newParams}` : '/community/new'

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  const filterKey = `${p.category}|${p.sort}|${p.componentSlug}|${p.query.trim()}`
  useEffect(() => {
    const startIdx = prevKeyRef.current === filterKey ? prevCountRef.current : 0
    prevKeyRef.current = filterKey
    prevCountRef.current = p.threads.length
    if (p.threads.length > startIdx) {
      animateCardsEntrance(gsapRef.current, listRef.current, '[data-thread-row]', startIdx)
    }
  }, [filterKey, p.threads.length])

  useEffect(() => {
    // After a failure only the button tries again, or scrolling would never stop asking.
    if (!p.hasMore || p.loading || p.loadingMore || p.moreFailed || p.selectedThreadId) return
    return observeFeedLoadMore(sentinelRef.current, listRef.current, () => loadMoreRef.current())
  }, [p.hasMore, p.loading, p.loadingMore, p.moreFailed, p.selectedThreadId])

  if (p.selectedThreadId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <ThreadDetailClient
          threadId={p.selectedThreadId}
          sourceMode={p.sourceMode}
          isJoined={p.isJoined}
          onToggleJoin={p.onToggleJoin}
          onOpenCommunity={p.onOpenCommunity}
          onBack={() => p.onSelectThread(null)}
          onThreadChange={p.onThreadChange}
        />
      </div>
    )
  }

  return (
    <div ref={listRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-7">
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3.5 pb-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={p.query}
              onChange={(e) => p.onQuery(e.target.value)}
              placeholder={m.searchPlaceholder}
              aria-label={m.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-border/80 bg-card pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:justify-end">
            <ForumSortDock sort={p.sort} onSort={p.onSort} />

            <Link
              href={newHref}
              className={`${buttonClasses({ variant: 'primary', size: 'sm' })} h-10 shrink-0 grow gap-1.5 sm:grow-0 whitespace-nowrap rounded-xl px-3.5 transition-transform active:scale-95`}
            >
              <PlusIcon size={15} />
              <span>{m.newThread}</span>
            </Link>
          </div>
        </div>

        {p.scopedToComponent ? null : (
          <ForumTagBar category={p.category} onCategory={p.onCategory} />
        )}

        {p.componentSlug && !p.scopedToComponent ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1 font-mono text-primary">
              {m.filteringComponent(p.componentSlug)}
            </span>
            <button
              type="button"
              onClick={p.onClearComponent}
              className="cursor-pointer font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {m.clearFilter}
            </button>
          </div>
        ) : null}

        {p.problem === 'signin' ? <CommunityAuthBanner /> : null}
        {p.problem && p.problem !== 'signin' ? (
          <p role="alert" className="text-sm text-danger">
            {m.problems[p.problem]}
          </p>
        ) : null}
      </div>

      {p.loadFailed ? (
        <FeedLoadFailed onRetry={p.onReload} />
      ) : p.loading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{m.loading}</p>
      ) : p.threads.length === 0 ? (
        <div className="mx-auto flex w-full max-w-[780px] flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
          <p className="text-base font-semibold text-foreground">{m.emptyTitle}</p>
          <p className="max-w-md text-sm text-muted-foreground">{m.emptyBody}</p>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3 pb-8">
          {p.threads.map((thread) => (
            <ThreadRow
              key={thread.id}
              thread={thread}
              upvoted={p.upvotedIds.includes(thread.id)}
              joined={thread.componentSlug ? p.isJoined(thread.componentSlug) : false}
              onToggleUpvote={p.onToggleUpvote}
              onToggleJoin={p.onToggleJoin}
              onOpenCommunity={p.onOpenCommunity}
              onSelect={(id) => p.onSelectThread(id)}
            />
          ))}
          {p.hasMore ? (
            <FeedLoadMore
              ref={sentinelRef}
              loading={p.loadingMore}
              failed={p.moreFailed}
              remaining={p.remainingCount}
              onLoadMore={p.onLoadMore}
            />
          ) : null}
        </div>
      )}
    </div>
  )
}
