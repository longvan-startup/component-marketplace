'use client'

import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
/**
 * Stateful paginated hook for the Forum feed across `live` REST API and `mock`
 * local store. Loads `FORUM_PAGE_SIZE` threads per batch so the feed never
 * mounts or fetches dozens of threads in a single burst.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ApiMode } from '../catalog/catalog-source'
import { fetchForumThreads, toggleForumUpvoteLive } from './community-api'
import {
  type CommunityState,
  createInitialCommunityState,
  filterThreads,
  loadCommunityState,
  saveCommunityState,
  toggleThreadUpvote,
} from './community-store'
import type { ForumCategorySlug, ForumSort, ThreadSummary } from './community-types'

export const FORUM_PAGE_SIZE = 6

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
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [mockLimit, setMockLimit] = useState(FORUM_PAGE_SIZE)
  const [liveThreads, setLiveThreads] = useState<ThreadSummary[]>(() => [...(initialThreads ?? [])])
  const [liveTotal, setLiveTotal] = useState<number>(initialTotal ?? initialThreads?.length ?? 0)
  const [livePage, setLivePage] = useState(1)
  const [liveUpvoted, setLiveUpvoted] = useState<string[]>([])
  const [loading, setLoading] = useState(sourceMode === 'live' && !initialThreads)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [category, setCategory] = useState<ForumCategorySlug | 'all'>(initialCategory)
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState<ForumSort>('active')
  const skipFirstFetchRef = useRef(sourceMode === 'live' && Boolean(initialThreads))
  const loadingMoreRef = useRef(false)

  useEffect(() => {
    if (sourceMode === 'mock') setMockState(loadCommunityState())
  }, [sourceMode])

  useEffect(() => {
    if (sourceMode !== 'mock') return
    void category
    void componentSlug
    void query
    void sort
    setMockLimit(FORUM_PAGE_SIZE)
  }, [sourceMode, category, componentSlug, query, sort])

  const loadLive = useCallback(async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const res = await fetchForumThreads({
        category,
        componentSlug: componentSlug || undefined,
        q: query,
        sort,
        page: 1,
        pageSize: FORUM_PAGE_SIZE,
      })
      setLiveThreads(res.items)
      setLiveTotal(res.total)
      setLivePage(1)
    } catch {
      setLoadFailed(true)
    } finally {
      setLoading(false)
    }
  }, [category, componentSlug, query, sort])

  useEffect(() => {
    if (sourceMode !== 'live') return
    if (skipFirstFetchRef.current) {
      skipFirstFetchRef.current = false
      return
    }
    const timer = setTimeout(() => void loadLive(), query ? 220 : 0)
    return () => clearTimeout(timer)
  }, [sourceMode, loadLive, query])

  const mockFiltered: ThreadSummary[] = useMemo(
    () =>
      sourceMode === 'mock'
        ? filterThreads(mockState.threads, {
            category,
            componentSlug: componentSlug || undefined,
            q: query,
            sort,
          })
        : [],
    [sourceMode, mockState.threads, category, componentSlug, query, sort],
  )

  const visible: ThreadSummary[] = useMemo(
    () => (sourceMode === 'live' ? liveThreads : mockFiltered.slice(0, mockLimit)),
    [sourceMode, liveThreads, mockFiltered, mockLimit],
  )

  const totalCount = sourceMode === 'live' ? liveTotal : mockFiltered.length
  const remainingCount = Math.max(0, totalCount - visible.length)
  const hasMore = remainingCount > 0

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMoreRef.current) return
    if (sourceMode === 'mock') {
      setMockLimit((n) => n + FORUM_PAGE_SIZE)
      return
    }
    loadingMoreRef.current = true
    setLoadingMore(true)
    try {
      const nextPage = livePage + 1
      const res = await fetchForumThreads({
        category,
        componentSlug: componentSlug || undefined,
        q: query,
        sort,
        page: nextPage,
        pageSize: FORUM_PAGE_SIZE,
      })
      setLiveThreads((prev) => {
        const seen = new Set(prev.map((item) => item.id))
        return [...prev, ...res.items.filter((item) => !seen.has(item.id))]
      })
      setLiveTotal(res.total)
      setLivePage(nextPage)
    } catch {
      setLoadFailed(true)
    } finally {
      loadingMoreRef.current = false
      setLoadingMore(false)
    }
  }, [hasMore, sourceMode, livePage, category, componentSlug, query, sort])

  const toggleUpvote = async (id: string) => {
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const next = toggleThreadUpvote(prev, id)
        saveCommunityState(next)
        return next
      })
      return
    }
    setAuthPrompt(false)
    try {
      const res = await toggleForumUpvoteLive(id, liveUpvoted.includes(id))
      setLiveUpvoted((prev) =>
        res.upvoted ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id),
      )
      setLiveThreads((prev) =>
        prev.map((t) => (t.id === id ? { ...t, upvoteCount: res.upvoteCount } : t)),
      )
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) setAuthPrompt(true)
    }
  }

  return {
    visible,
    totalCount,
    remainingCount,
    hasMore,
    loadingMore,
    loadMore,
    upvotedIds: sourceMode === 'live' ? liveUpvoted : mockState.upvotedIds,
    loading,
    loadFailed,
    authPrompt,
    category,
    setCategory,
    componentSlug,
    setComponentSlug,
    query,
    setQuery,
    sort,
    setSort,
    reload: loadLive,
    toggleUpvote,
  }
}
