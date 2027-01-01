/** Reactions of this user and the counts they change, shared by the feed and the open post. */
import {
  type Counted,
  type OwnReactions,
  type ReactionKind,
  withOwnReaction,
  withReaction,
} from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { type DemoState, reactInDemo } from '../../../data/community/demo-state'
import { fetchOwnReactions, reactToThread } from '../../../data/community/forum/forum-api'
import type { ThreadSummary } from '../../../data/community/types'
import type { ApiOptions } from '../../../data/http/api-client'
import { useSession } from '../../../shell/session/session-context'

export interface Reactions {
  own: OwnReactions
  /** The post with the newest counts this app knows of. */
  counted: <T extends ThreadSummary>(thread: T) => T
  /** Shows the reaction at once and puts it back when the API says no, then throws. */
  react: (thread: ThreadSummary, kind: ReactionKind | null) => Promise<void>
  /** These posts were just read again, so their own counts are right. */
  settle: (threads: readonly ThreadSummary[]) => void
}

export function useReactions(
  live: boolean,
  api: ApiOptions,
  demo: OwnReactions,
  changeDemo: (change: (state: DemoState) => DemoState) => void,
): Reactions {
  const userId = useSession().user?.id
  const [own, setOwn] = useState<OwnReactions>({})
  const [counts, setCounts] = useState<Readonly<Record<string, Counted>>>({})
  const sending = useRef(new Set<string>())

  useEffect(() => {
    setOwn({})
    if (!live || !userId) return
    let active = true
    fetchOwnReactions(api)
      .then((saved) => {
        /* the user may have reacted while this was loading */
        if (active) setOwn((current) => ({ ...saved, ...current }))
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [live, api, userId])

  const settle = useCallback((threads: readonly ThreadSummary[]) => {
    setCounts((current) => {
      const ids = new Set(threads.map(({ id }) => id))
      const kept = Object.entries(current).filter(([id]) => !ids.has(id))
      return kept.length === Object.keys(current).length ? current : Object.fromEntries(kept)
    })
  }, [])

  return useMemo(() => {
    const counted = <T extends ThreadSummary>(thread: T): T => ({ ...thread, ...counts[thread.id] })
    return {
      own: live ? own : demo,
      counted,
      settle,
      react: async (thread, kind) => {
        const { id } = thread
        if (!live) return changeDemo((state) => reactInDemo(state, id, kind))
        if (sending.current.has(id)) return
        sending.current.add(id)
        const show = (of: Counted, reaction: ReactionKind | null) => {
          const { upvoteCount, reactionCounts } = of
          setCounts((current) => ({ ...current, [id]: { upvoteCount, reactionCounts } }))
          setOwn((current) => withOwnReaction(current, id, reaction))
        }
        const before = own[id]
        const now = counted(thread)
        show(withReaction(now, before, kind), kind)
        try {
          show(await reactToThread(id, kind, api), kind)
        } catch (error) {
          show(now, before ?? null)
          throw error
        } finally {
          sending.current.delete(id)
        }
      },
    }
  }, [live, api, own, counts, demo, changeDemo, settle])
}
