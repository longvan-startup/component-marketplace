/** One thread with its replies, and the actions on them. */
import { useEffect, useState } from 'react'

import {
  addDemoReply,
  demoAuthor,
  toggleDemoAccepted,
  toggleDemoUpvote,
} from '../../../data/community/demo-state'
import {
  createReply,
  fetchThread,
  setAcceptedReply,
  toggleUpvote,
} from '../../../data/community/forum/forum-api'
import type { ForumReply, ThreadDetail } from '../../../data/community/types'
import { ApiClientError } from '../../../data/http/api-client'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useCommunity } from './community-context'

interface LiveThread {
  thread: ThreadDetail | null
  replies: readonly ForumReply[]
  upvoted: boolean
}

export function useThreadDetail(threadId: string) {
  const { live, api, demo, changeDemo } = useCommunity()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const [data, setData] = useState<LiveThread | null>(null)
  const [failed, setFailed] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [errorText, setErrorText] = useState<string | null>(null)

  useEffect(() => {
    if (!live) return
    let active = true
    setData(null)
    setFailed(false)
    fetchThread(threadId, api)
      .then((found) => {
        if (!active) return
        setData({ thread: found?.thread ?? null, replies: found?.replies ?? [], upvoted: false })
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [live, api, threadId])

  const demoThread = demo.threads.find((item) => item.id === threadId) ?? null
  const thread = live ? (data?.thread ?? null) : demoThread
  const replies = live
    ? (data?.replies ?? [])
    : demo.replies.filter((reply) => reply.threadId === threadId)
  const upvoted = live ? (data?.upvoted ?? false) : demo.upvotedIds.includes(threadId)

  const patch = (change: (current: LiveThread) => Partial<LiveThread>) =>
    setData((current) => (current ? { ...current, ...change(current) } : current))

  /** Runs a live write; false when it failed, with the reason on screen. */
  const attempt = async (write: () => Promise<void>): Promise<boolean> => {
    setAuthPrompt(false)
    setErrorText(null)
    try {
      await write()
      return true
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) setAuthPrompt(true)
      else setErrorText(m.loadError)
      return false
    }
  }

  const upvote = () => {
    if (!live) return changeDemo((state) => toggleDemoUpvote(state, threadId))
    void attempt(async () => {
      const next = await toggleUpvote(threadId, upvoted, api)
      patch((current) => ({
        upvoted: next.upvoted,
        thread: current.thread && { ...current.thread, upvoteCount: next.upvoteCount },
      }))
    })
  }

  const toggleAccepted = (replyId: string) => {
    if (!live) return changeDemo((state) => toggleDemoAccepted(state, threadId, replyId))
    void attempt(async () => {
      const next = thread?.acceptedReplyId === replyId ? null : replyId
      const updated = await setAcceptedReply(threadId, next, api)
      patch(() => ({ thread: updated }))
    })
  }

  const reply = async (draft: string, parentReplyId: string | null): Promise<boolean> => {
    const body = draft.trim()
    if (!thread || !body) return false
    if (!live) {
      const author = demoAuthor(m.guestAuthor)
      changeDemo((state) => addDemoReply(state, { threadId, parentReplyId, body, author }))
      return true
    }
    return attempt(async () => {
      const created = await createReply(threadId, { parentReplyId, body }, api)
      patch((current) => ({ replies: [...current.replies, created] }))
    })
  }

  return {
    thread,
    replies,
    upvoted,
    loading: live && !data && !failed,
    failed,
    authPrompt,
    errorText,
    upvote,
    toggleAccepted,
    reply,
  }
}
