'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Interactive Community Forum feed UI wired to `useForumFeed`. */
import Link from 'next/link'
import { useRef } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ForumCategorySlug, ThreadSummary } from '../../../features/community/community-types'
import { useForumFeed } from '../../../features/community/use-forum-feed'
import { useMessages } from '../../../i18n/client'
import { CommunityAuthBanner } from './community-auth-banner'
import { CommunityHeader } from './community-header'
import { ForumFilters } from './forum-filters'
import { ThreadRow } from './thread-row'

export function ForumFeedClient({
  sourceMode = 'mock',
  initialThreads,
  initialCategory = 'all',
  initialComponent = '',
  initialQuery = '',
}: {
  sourceMode?: ApiMode
  initialThreads?: readonly ThreadSummary[]
  initialCategory?: ForumCategorySlug | 'all'
  initialComponent?: string
  initialQuery?: string
}) {
  const m = useMessages().community
  const listRef = useRef<HTMLDivElement>(null)
  const feed = useForumFeed({
    sourceMode,
    initialThreads,
    initialCategory,
    initialComponent,
    initialQuery,
  })

  useGsapScope(listRef, ({ gsap, qa }) => {
    const rows = qa('[data-thread-row]')
    if (!rows.length) return
    gsap.fromTo(
      rows,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    )
  })

  return (
    <div className="flex flex-col gap-6 pb-8">
      <CommunityHeader
        mode="forum"
        sourceMode={sourceMode}
        eyebrow={m.eyebrow}
        title={m.title}
        subtitle={m.subtitle}
      />

      <ForumFilters
        category={feed.category}
        sort={feed.sort}
        query={feed.query}
        componentSlug={feed.componentSlug}
        onCategory={feed.setCategory}
        onSort={feed.setSort}
        onQuery={feed.setQuery}
        onClearComponent={() => feed.setComponentSlug('')}
      />

      {feed.authPrompt ? <CommunityAuthBanner /> : null}

      <div ref={listRef}>
        {feed.loadFailed ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">{m.loadError}</p>
            <button
              type="button"
              onClick={() => void feed.reload()}
              className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            >
              {m.retryAction}
            </button>
          </div>
        ) : feed.loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">{m.loading}</p>
        ) : feed.visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <p className="text-base font-semibold text-foreground">{m.emptyTitle}</p>
            <p className="max-w-md text-sm text-muted-foreground">{m.emptyBody}</p>
            <Link
              href={
                feed.componentSlug
                  ? `/community/new?component=${encodeURIComponent(feed.componentSlug)}`
                  : '/community/new'
              }
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {m.newThread}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="divide-y divide-border/80 border-y border-border/80">
              {feed.visible.map((thread) => (
                <ThreadRow
                  key={thread.id}
                  thread={thread}
                  upvoted={feed.upvotedIds.includes(thread.id)}
                  onToggleUpvote={(id) => void feed.toggleUpvote(id)}
                />
              ))}
            </div>
            {feed.hasMore ? (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  disabled={feed.loadingMore}
                  onClick={() => void feed.loadMore()}
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  {feed.loadingMore ? m.loadingMore : m.loadMoreThreads(feed.remainingCount)}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
