'use client'

/** Stateful hook for the Forum feed across `live` REST API and `mock` local store. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiClientError } from '../../lib/api-client'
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

export function useForumFeed({
  sourceMode,
  initialThreads,
  initialCategory,
  initialComponent,
  initialQuery,
}: {
  sourceMode: ApiMode
  initialThreads?: readonly ThreadSummary[]
  initialCategory: ForumCategorySlug | 'all'
  initialComponent: string
  initialQuery: string
}) {
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [liveThreads, setLiveThreads] = useState<ThreadSummary[]>(() => [...(initialThreads ?? [])])
  const [liveUpvoted, setLiveUpvoted] = useState<string[]>([])
  const [loading, setLoading] = useState(sourceMode === 'live' && !initialThreads)
  const [loadFailed, setLoadFailed] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [category, setCategory] = useState<ForumCategorySlug | 'all'>(initialCategory)
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState<ForumSort>('active')
  const skipFirstFetchRef = useRef(sourceMode === 'live' && Boolean(initialThreads))

  useEffect(() => {
    if (sourceMode === 'mock') setMockState(loadCommunityState())
  }, [sourceMode])

  const loadLive = useCallback(async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const res = await fetchForumThreads({
        category,
        componentSlug: componentSlug || undefined,
        q: query,
        sort,
        pageSize: 30,
      })
      setLiveThreads(res.items)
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

  const visible: ThreadSummary[] = useMemo(
    () =>
      sourceMode === 'live'
        ? liveThreads
        : filterThreads(mockState.threads, {
            category,
            componentSlug: componentSlug || undefined,
            q: query,
            sort,
          }),
    [sourceMode, liveThreads, mockState.threads, category, componentSlug, query, sort],
  )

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
