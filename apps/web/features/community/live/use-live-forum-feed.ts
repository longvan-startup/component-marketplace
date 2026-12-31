'use client'

/** The Forum feed over REST: pages of threads, likes, and what went wrong. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchForumThreads, toggleForumUpvoteLive } from '../community-api'
import type { ForumCategorySlug, ForumSort, ThreadSummary } from '../community-types'
import { type CommunityProblem, communityProblem } from './community-problem'
import { setThreadLiked, useLikedThreads } from './use-liked-threads'

export const FORUM_PAGE_SIZE = 6
const TYPING_MS = 220

export function useLiveForumFeed({
  enabled,
  initialThreads,
  initialTotal,
  category,
  componentSlug,
  query,
  sort,
}: {
  enabled: boolean
  initialThreads?: readonly ThreadSummary[]
  initialTotal?: number
  category: ForumCategorySlug | 'all'
  componentSlug: string
  query: string
  sort: ForumSort
}) {
  const [threads, setThreads] = useState<ThreadSummary[]>(() => [...(initialThreads ?? [])])
  const [total, setTotal] = useState<number>(initialTotal ?? initialThreads?.length ?? 0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(enabled && !initialThreads)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [moreFailed, setMoreFailed] = useState(false)
  const [problem, setProblem] = useState<CommunityProblem | null>(null)
  const upvotedIds = useLikedThreads(enabled)
  const skipFirstFetchRef = useRef(enabled && Boolean(initialThreads))
  /** Grows with every new list, so an answer for older filters is dropped. */
  const turnRef = useRef(0)
  const loadingMoreRef = useRef(false)
  const likingRef = useRef(new Set<string>())

  const fetchPage = useCallback(
    (wanted: number) =>
      fetchForumThreads({
        category,
        componentSlug: componentSlug || undefined,
        q: query,
        sort,
        page: wanted,
        pageSize: FORUM_PAGE_SIZE,
      }),
    [category, componentSlug, query, sort],
  )

  const reload = useCallback(async () => {
    turnRef.current += 1
    const turn = turnRef.current
    loadingMoreRef.current = false
    setLoadingMore(false)
    setLoading(true)
    setLoadFailed(false)
    setMoreFailed(false)
    try {
      const res = await fetchPage(1)
      if (turn !== turnRef.current) return
      setThreads(res.items)
      setTotal(res.total)
      setPage(1)
    } catch {
      if (turn === turnRef.current) setLoadFailed(true)
    } finally {
      if (turn === turnRef.current) setLoading(false)
    }
  }, [fetchPage])

  useEffect(() => {
    if (!enabled) return
    if (skipFirstFetchRef.current) {
      skipFirstFetchRef.current = false
      return
    }
    const timer = setTimeout(() => void reload(), query ? TYPING_MS : 0)
    return () => clearTimeout(timer)
  }, [enabled, reload, query])

  const loadMore = async () => {
    if (loadingMoreRef.current) return
    const turn = turnRef.current
    loadingMoreRef.current = true
    setLoadingMore(true)
    setMoreFailed(false)
    try {
      const res = await fetchPage(page + 1)
      if (turn !== turnRef.current) return
      setThreads((prev) => {
        const seen = new Set(prev.map((item) => item.id))
        return [...prev, ...res.items.filter((item) => !seen.has(item.id))]
      })
      setTotal(res.total)
      setPage(page + 1)
    } catch {
      if (turn === turnRef.current) setMoreFailed(true)
    } finally {
      if (turn === turnRef.current) {
        loadingMoreRef.current = false
        setLoadingMore(false)
      }
    }
  }

  /** Puts newer numbers of one thread in the list, e.g. after it was open. */
  const patchThread = useCallback((next: ThreadSummary) => {
    setThreads((prev) => prev.map((item) => (item.id === next.id ? { ...item, ...next } : item)))
  }, [])

  const toggleUpvote = async (id: string) => {
    if (likingRef.current.has(id)) return
    likingRef.current.add(id)
    setProblem(null)
    try {
      const { upvoted, upvoteCount } = await toggleForumUpvoteLive(id, upvotedIds.includes(id))
      setThreadLiked(id, upvoted)
      setThreads((prev) => prev.map((item) => (item.id === id ? { ...item, upvoteCount } : item)))
    } catch (error) {
      setProblem(communityProblem(error))
    } finally {
      likingRef.current.delete(id)
    }
  }

  return {
    threads,
    total,
    loading,
    loadingMore,
    loadFailed,
    moreFailed,
    problem,
    upvotedIds,
    reload,
    loadMore,
    patchThread,
    toggleUpvote,
  }
}
