/** The thread list, loaded page by page with the current filter. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { toggleDemoUpvote } from '../../../data/community/demo-state'
import { fetchThreads, toggleUpvote } from '../../../data/community/forum/forum-api'
import { filterThreads, type ThreadQuery } from '../../../data/community/forum/thread-query'
import type { ThreadSummary } from '../../../data/community/types'
import { ApiClientError } from '../../../data/http/api-client'
import { useCommunity } from './community-context'

export const THREADS_PER_PAGE = 6
const TYPING_MS = 220

type Status = 'loading' | 'ready' | 'more' | 'failed'
const EMPTY = { items: [] as readonly ThreadSummary[], total: 0, page: 1 }

export function useForumFeed(componentSlug: string) {
  const { live, api, demo, changeDemo } = useCommunity()
  const [query, setQuery] = useState<ThreadQuery>({
    category: 'all',
    componentSlug,
    q: '',
    sort: 'active',
  })
  const [result, setResult] = useState(EMPTY)
  const [status, setStatus] = useState<Status>('loading')
  const [liveUpvoted, setLiveUpvoted] = useState<readonly string[]>([])
  const [authPrompt, setAuthPrompt] = useState(false)
  const [demoLimit, setDemoLimit] = useState(THREADS_PER_PAGE)
  /* only the newest request may write, an older one can arrive late */
  const request = useRef(0)

  const load = useCallback(async () => {
    request.current += 1
    const mine = request.current
    setStatus('loading')
    try {
      const { items, total } = await fetchThreads(
        { ...query, page: 1, pageSize: THREADS_PER_PAGE },
        api,
      )
      if (mine !== request.current) return
      setResult({ items, total, page: 1 })
      setStatus('ready')
    } catch {
      if (mine === request.current) setStatus('failed')
    }
  }, [query, api])

  useEffect(() => {
    if (!live) return
    const timer = setTimeout(() => void load(), query.q ? TYPING_MS : 0)
    return () => clearTimeout(timer)
  }, [live, load, query.q])

  const matches = useMemo(
    () => (live ? [] : filterThreads(demo.threads, query)),
    [live, demo.threads, query],
  )
  const threads: readonly ThreadSummary[] = live ? result.items : matches.slice(0, demoLimit)
  const remaining = Math.max(0, (live ? result.total : matches.length) - threads.length)

  const loadMore = useCallback(async () => {
    if (!live) return setDemoLimit((limit) => limit + THREADS_PER_PAGE)
    if (status !== 'ready') return
    const mine = request.current
    setStatus('more')
    try {
      const page = result.page + 1
      const next = await fetchThreads({ ...query, page, pageSize: THREADS_PER_PAGE }, api)
      if (mine !== request.current) return
      setResult(({ items }) => {
        const seen = new Set(items.map((item) => item.id))
        return {
          items: [...items, ...next.items.filter((item) => !seen.has(item.id))],
          total: next.total,
          page,
        }
      })
      setStatus('ready')
    } catch {
      if (mine === request.current) setStatus('failed')
    }
  }, [live, status, result.page, query, api])

  const upvotedIds = live ? liveUpvoted : demo.upvotedIds
  const upvote = async (id: string) => {
    if (!live) return changeDemo((state) => toggleDemoUpvote(state, id))
    setAuthPrompt(false)
    try {
      const { upvoted, upvoteCount } = await toggleUpvote(id, upvotedIds.includes(id), api)
      setLiveUpvoted((ids) => [...ids.filter((item) => item !== id), ...(upvoted ? [id] : [])])
      setResult((current) => ({
        ...current,
        items: current.items.map((item) => (item.id === id ? { ...item, upvoteCount } : item)),
      }))
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) setAuthPrompt(true)
    }
  }

  const change = useCallback((patch: Partial<ThreadQuery>) => {
    setDemoLimit(THREADS_PER_PAGE)
    setQuery((current) => ({ ...current, ...patch }))
  }, [])

  return {
    query,
    change,
    threads,
    remaining,
    status: live ? status : 'ready',
    upvotedIds,
    authPrompt,
    load,
    /** reads the first page again; sample data is always up to date */
    reload: () => {
      if (live) void load()
    },
    loadMore,
    upvote,
  }
}
export type ForumFeed = ReturnType<typeof useForumFeed>
