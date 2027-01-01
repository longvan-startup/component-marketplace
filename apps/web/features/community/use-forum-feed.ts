'use client'

/**
 * The Forum feed across the `live` REST API and the `mock` local store. Threads
 * come `FORUM_PAGE_SIZE` at a time, so the feed never mounts dozens at once.
 */
import type { ReactionKind } from '@marketplace/shared'
import { useEffect, useMemo, useState } from 'react'
import type { ApiMode } from '../catalog/catalog-source'
import {
  type CommunityState,
  createInitialCommunityState,
  filterThreads,
  loadCommunityState,
  saveCommunityState,
} from './community-store'
import type { ForumCategorySlug, ForumSort, ThreadSummary } from './community-types'
import { FORUM_PAGE_SIZE, useLiveForumFeed } from './live/use-live-forum-feed'
import { reactToThread } from './reactions'

export function useForumFeed({
  sourceMode,
  initialThreads,
  initialTotal,
  initialCategory,
  initialComponent,
  initialQuery,
}: {
  sourceMode: ApiMode
  initialThreads?: readonly ThreadSummary[]
  initialTotal?: number
  initialCategory: ForumCategorySlug | 'all'
  initialComponent: string
  initialQuery: string
}) {
  const isLive = sourceMode === 'live'
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [mockLimit, setMockLimit] = useState(FORUM_PAGE_SIZE)
  const [category, setCategory] = useState<ForumCategorySlug | 'all'>(initialCategory)
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState<ForumSort>('active')
  const live = useLiveForumFeed({
    enabled: isLive,
    initialThreads,
    initialTotal,
    category,
    componentSlug,
    query,
    sort,
  })

  useEffect(() => {
    if (!isLive) setMockState(loadCommunityState())
  }, [isLive])

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new filter starts from the first page
  useEffect(() => {
    setMockLimit(FORUM_PAGE_SIZE)
  }, [category, componentSlug, query, sort])

  const mockFiltered: ThreadSummary[] = useMemo(
    () =>
      isLive
        ? []
        : filterThreads(mockState.threads, {
            category,
            componentSlug: componentSlug || undefined,
            q: query,
            sort,
          }),
    [isLive, mockState.threads, category, componentSlug, query, sort],
  )
  const visible = useMemo(
    () => (isLive ? live.threads : mockFiltered.slice(0, mockLimit)),
    [isLive, live.threads, mockFiltered, mockLimit],
  )
  const totalCount = isLive ? live.total : mockFiltered.length
  const remainingCount = Math.max(0, totalCount - visible.length)
  const hasMore = remainingCount > 0

  const loadMore = async () => {
    if (!hasMore) return
    if (isLive) await live.loadMore()
    else setMockLimit((n) => n + FORUM_PAGE_SIZE)
  }

  const react = async (id: string, kind: ReactionKind | null) => {
    if (isLive) return live.react(id, kind)
    setMockState((prev) => {
      const next = reactToThread(prev, id, kind)
      saveCommunityState(next)
      return next
    })
  }

  const patchThread = (next: ThreadSummary) => {
    if (isLive) live.patchThread(next)
    else setMockState(loadCommunityState())
  }

  return {
    visible,
    totalCount,
    remainingCount,
    hasMore,
    loadingMore: live.loadingMore,
    loadMore,
    reactions: isLive ? live.reactions : mockState.reactions,
    loading: live.loading,
    loadFailed: live.loadFailed,
    moreFailed: live.moreFailed,
    authPrompt: live.problem === 'signin',
    problem: live.problem,
    category,
    setCategory,
    componentSlug,
    setComponentSlug,
    query,
    setQuery,
    sort,
    setSort,
    reload: live.reload,
    patchThread,
    react,
  }
}
