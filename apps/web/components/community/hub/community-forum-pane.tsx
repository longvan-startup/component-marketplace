'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/** The feed: a flat list of posts that loads more on scroll, or the post being read. */
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { useForumFeed } from '../../../features/community/use-forum-feed'
import { useMessages } from '../../../i18n/client'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { ThreadDetailClient } from '../forum/thread-detail-client'
import { ThreadRow } from '../forum/thread-row'
import { animateRowsEntrance, observeFeedLoadMore } from '../server/community-motion'
import { groupName } from '../server/group-name'
import { COLUMN, GUTTER } from './community-topbar'
import { FeedLoadFailed, FeedLoadMore } from './feed-load-more'
import { FeedToolbar } from './feed-toolbar'

export function CommunityForumPane({
  sourceMode,
  feed,
  inGroup,
  selectedThreadId,
  items,
  onOpenGroup,
  onClearGroup,
  onSelectThread,
}: {
  sourceMode: ApiMode
  feed: ReturnType<typeof useForumFeed>
  inGroup: boolean
  selectedThreadId: string | null
  items: readonly CatalogItem[]
  onOpenGroup: (slug: string) => void
  onClearGroup: () => void
  onSelectThread: (id: string | null) => void
}) {
  const m = useMessages().community
  const listRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const prevKeyRef = useRef('')
  const prevCountRef = useRef(0)
  const loadMoreRef = useRef(feed.loadMore)
  loadMoreRef.current = feed.loadMore
  const threads = feed.visible
  const nameOf = (slug: string) => groupName(slug, items)

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  /* a post opens at its top, going back returns to the same place in the list */
  const listTopRef = useRef(0)
  const openThread = (id: string) => {
    listTopRef.current = listRef.current?.scrollTop ?? 0
    onSelectThread(id)
  }
  useLayoutEffect(() => {
    if (!selectedThreadId && listRef.current) listRef.current.scrollTop = listTopRef.current
  }, [selectedThreadId])

  const filterKey = `${feed.category}|${feed.sort}|${feed.componentSlug}|${feed.query.trim()}`
  useEffect(() => {
    const startIdx = prevKeyRef.current === filterKey ? prevCountRef.current : 0
    prevKeyRef.current = filterKey
    prevCountRef.current = threads.length
    if (threads.length > startIdx) {
      animateRowsEntrance(gsapRef.current, listRef.current, '[data-thread-row]', startIdx)
    }
  }, [filterKey, threads.length])

  const canLoadMore = feed.hasMore && !feed.loading && !feed.loadingMore && !feed.moreFailed
  useEffect(() => {
    // After a failure only the button tries again, or scrolling would never stop asking.
    if (!canLoadMore || selectedThreadId) return
    return observeFeedLoadMore(
      sentinelRef.current,
      listRef.current,
      () => void loadMoreRef.current(),
    )
  }, [canLoadMore, selectedThreadId])

  if (selectedThreadId) {
    return (
      <div key={selectedThreadId} className={`min-h-0 flex-1 overflow-y-auto ${GUTTER}`}>
        <div className={`${COLUMN} py-5 sm:py-7`}>
          <ThreadDetailClient
            threadId={selectedThreadId}
            sourceMode={sourceMode}
            items={items}
            onOpenGroup={onOpenGroup}
            onBack={() => onSelectThread(null)}
            onThreadChange={feed.patchThread}
          />
        </div>
      </div>
    )
  }

  return (
    <div key="list" ref={listRef} className={`min-h-0 flex-1 overflow-y-auto ${GUTTER}`}>
      <div className={`${COLUMN} flex flex-col pb-10 pt-3`}>
        <FeedToolbar
          query={feed.query}
          sort={feed.sort}
          category={feed.category}
          showTopics={!inGroup}
          onQuery={feed.setQuery}
          onSort={feed.setSort}
          onCategory={feed.setCategory}
        />

        {feed.componentSlug && !inGroup ? (
          <p className="flex flex-wrap gap-x-3 pt-4 text-sm text-muted-foreground">
            {nameOf(feed.componentSlug)}
            <button
              type="button"
              onClick={onClearGroup}
              className="cursor-pointer text-foreground underline underline-offset-4"
            >
              {m.clearFilter}
            </button>
          </p>
        ) : null}

        {feed.problem === 'signin' ? (
          <div className="pt-4">
            <CommunityAuthBanner />
          </div>
        ) : feed.problem ? (
          <p role="alert" className="pt-4 text-sm text-danger">
            {m.problems[feed.problem]}
          </p>
        ) : null}

        {feed.loadFailed ? (
          <FeedLoadFailed onRetry={() => void feed.reload()} />
        ) : feed.loading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{m.loading}</p>
        ) : threads.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{m.empty}</p>
        ) : (
          <div className="divide-y divide-border">
            {threads.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                upvoted={feed.upvotedIds.includes(thread.id)}
                groupLabel={
                  thread.componentSlug && !inGroup ? nameOf(thread.componentSlug) : undefined
                }
                showTopic={feed.category === 'all'}
                onToggleUpvote={(id) => void feed.toggleUpvote(id)}
                onOpenGroup={onOpenGroup}
                onSelect={openThread}
              />
            ))}
          </div>
        )}
        {feed.hasMore && !feed.loading && !feed.loadFailed && threads.length > 0 ? (
          <FeedLoadMore
            ref={sentinelRef}
            loading={feed.loadingMore}
            failed={feed.moreFailed}
            onLoadMore={() => void feed.loadMore()}
          />
        ) : null}
      </div>
    </div>
  )
}
