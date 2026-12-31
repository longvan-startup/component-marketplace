'use client'

import { useNavSession } from '@marketplace/web-kit/session/nav-session'
/** Stateful hook for Thread Detail across `live` REST API and `mock` local store. */
import { useEffect, useMemo, useState } from 'react'
import type { ApiMode } from '../catalog/catalog-source'
import {
  createForumReplyLive,
  fetchForumThreadDetail,
  setForumAcceptedReplyLive,
  toggleForumUpvoteLive,
} from './community-api'
import {
  addReply,
  type CommunityState,
  createInitialCommunityState,
  loadCommunityState,
  saveCommunityState,
  setAcceptedReply,
  toggleThreadUpvote,
} from './community-store'
import type { ForumReply, ThreadDetail } from './community-types'
import { type CommunityProblem, communityProblem } from './live/community-problem'
import { setThreadLiked, useLikedThreads } from './live/use-liked-threads'

export function useThreadDetail({
  threadId,
  sourceMode,
  initialThread,
  initialReplies,
  guestAuthorName,
  loadErrorLabel,
  problemLabels,
}: {
  threadId: string
  sourceMode: ApiMode
  initialThread?: ThreadDetail | null
  initialReplies?: readonly ForumReply[]
  guestAuthorName: string
  loadErrorLabel: string
  problemLabels: Record<CommunityProblem, string>
}) {
  const { user } = useNavSession()
  const likedIds = useLikedThreads(sourceMode === 'live')
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [liveThread, setLiveThread] = useState<ThreadDetail | null>(initialThread ?? null)
  const [liveReplies, setLiveReplies] = useState<ForumReply[]>(() => [...(initialReplies ?? [])])
  const [loading, setLoading] = useState(sourceMode === 'live' && initialThread === undefined)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [errorText, setErrorText] = useState<string | null>(null)

  useEffect(() => {
    if (sourceMode === 'mock') {
      setMockState(loadCommunityState())
      return
    }
    if (initialThread !== undefined) return
    let active = true
    void fetchForumThreadDetail(threadId)
      .then((res) => {
        if (!active) return
        setLiveThread(res?.thread ?? null)
        setLiveReplies(res?.replies ?? [])
      })
      .catch(() => {
        if (active) setErrorText(loadErrorLabel)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [sourceMode, threadId, initialThread, loadErrorLabel])

  const thread = useMemo(
    () =>
      sourceMode === 'live'
        ? liveThread
        : (mockState.threads.find((t) => t.id === threadId || t.slug === threadId) ?? null),
    [sourceMode, liveThread, mockState.threads, threadId],
  )
  const replies = useMemo(
    () =>
      sourceMode === 'live'
        ? liveReplies
        : thread
          ? mockState.replies.filter((r) => r.threadId === thread.id)
          : [],
    [sourceMode, liveReplies, mockState.replies, thread],
  )

  const liveUpvoted = thread ? likedIds.includes(thread.id) : false
  // The API refuses anyone else, so nobody else gets the button.
  const mayAccept =
    sourceMode === 'mock' ||
    (user !== null && (user.role === 'admin' || user.id === thread?.author?.id))

  const handleApiError = (err: unknown) => {
    const problem = communityProblem(err)
    if (problem === 'signin') setAuthPrompt(true)
    else setErrorText(problemLabels[problem])
  }

  const toggleUpvote = async () => {
    if (!thread) return
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const next = toggleThreadUpvote(prev, thread.id)
        saveCommunityState(next)
        return next
      })
      return
    }
    setAuthPrompt(false)
    setErrorText(null)
    try {
      const res = await toggleForumUpvoteLive(thread.id, liveUpvoted)
      setThreadLiked(thread.id, res.upvoted)
      setLiveThread((prev) => (prev ? { ...prev, upvoteCount: res.upvoteCount } : prev))
    } catch (err) {
      handleApiError(err)
    }
  }

  const toggleAccepted = async (replyId: string) => {
    if (!thread) return
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const next = setAcceptedReply(prev, thread.id, replyId)
        saveCommunityState(next)
        return next
      })
      return
    }
    setAuthPrompt(false)
    setErrorText(null)
    try {
      const nextId = thread.acceptedReplyId === replyId ? null : replyId
      setLiveThread(await setForumAcceptedReplyLive(thread.id, nextId))
    } catch (err) {
      handleApiError(err)
    }
  }

  const postReply = async (rawBody: string, parentReplyId: string | null): Promise<boolean> => {
    const body = rawBody.trim()
    if (!thread || !body) return false
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const { state: next } = addReply(prev, {
          threadId: thread.id,
          parentReplyId,
          body,
          author: { id: '10000000-0000-4000-8000-000000000099', name: guestAuthorName },
        })
        saveCommunityState(next)
        return next
      })
      return true
    }
    setAuthPrompt(false)
    setErrorText(null)
    try {
      const created = await createForumReplyLive(thread.id, { parentReplyId, body })
      setLiveReplies((prev) => [...prev, created])
      setLiveThread((prev) => (prev ? { ...prev, replyCount: prev.replyCount + 1 } : prev))
      return true
    } catch (err) {
      handleApiError(err)
      return false
    }
  }

  return {
    thread,
    replies,
    upvoted: thread
      ? sourceMode === 'live'
        ? liveUpvoted
        : mockState.upvotedIds.includes(thread.id)
      : false,
    canAccept: thread?.threadType === 'question' && mayAccept,
    loading,
    authPrompt,
    errorText,
    toggleUpvote,
    toggleAccepted,
    postReply,
  }
}
