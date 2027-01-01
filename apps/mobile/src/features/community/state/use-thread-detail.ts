/** One thread with its replies, and the actions on them. */
import type { CommunityAttachment, ReactionKind } from '@marketplace/shared'
import { useEffect, useState } from 'react'

import { addDemoReply, demoAuthor, toggleDemoAccepted } from '../../../data/community/demo-state'
import { createReply, fetchThread, setAcceptedReply } from '../../../data/community/forum/forum-api'
import type { ForumReply, ThreadDetail } from '../../../data/community/types'
import { ApiClientError } from '../../../data/http/api-client'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useCommunity } from './community-context'

interface LiveThread {
  thread: ThreadDetail | null
  replies: readonly ForumReply[]
}

export function useThreadDetail(threadId: string) {
  const { live, api, demo, changeDemo, reactions } = useCommunity()
  const { settle } = reactions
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
        if (found) settle([found.thread])
        setData({ thread: found?.thread ?? null, replies: found?.replies ?? [] })
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [live, api, threadId, settle])

  const demoThread = demo.threads.find((item) => item.id === threadId) ?? null
  const liveThread = data?.thread ? reactions.counted(data.thread) : null
  const thread = live ? liveThread : demoThread
  const replies = live
    ? (data?.replies ?? [])
    : demo.replies.filter((reply) => reply.threadId === threadId)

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

  const react = (kind: ReactionKind | null) => {
    if (thread) void attempt(() => reactions.react(thread, kind))
  }

  const toggleAccepted = (replyId: string) => {
    if (!live) return changeDemo((state) => toggleDemoAccepted(state, threadId, replyId))
    void attempt(async () => {
      const next = thread?.acceptedReplyId === replyId ? null : replyId
      const updated = await setAcceptedReply(threadId, next, api)
      patch(() => ({ thread: updated }))
    })
  }

  const reply = async (
    draft: string,
    parentReplyId: string | null,
    attachments: CommunityAttachment[],
  ): Promise<boolean> => {
    const body = draft.trim()
    if (!thread || (!body && attachments.length === 0)) return false
    if (!live) {
      const author = demoAuthor(m.guestAuthor)
      changeDemo((state) =>
        addDemoReply(state, { threadId, parentReplyId, body, attachments, author }),
      )
      return true
    }
    return attempt(async () => {
      const created = await createReply(
        threadId,
        { parentReplyId, body, attachmentIds: attachments.map(({ id }) => id) },
        api,
      )
      patch((current) => ({ replies: [...current.replies, created] }))
    })
  }

  return {
    thread,
    replies,
    reaction: reactions.own[threadId],
    loading: live && !data && !failed,
    failed,
    authPrompt,
    errorText,
    react,
    toggleAccepted,
    reply,
  }
}
