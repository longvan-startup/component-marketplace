'use client'

import type { CommunityAttachment, ReactionKind } from '@marketplace/shared'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
/** Stateful hook for Thread Detail across `live` REST API and `mock` local store. */
import { useEffect, useMemo, useState } from 'react'
import { isModerator } from '../auth/admin-role'
import type { ApiMode } from '../catalog/catalog-source'
import {
  createForumReplyLive,
  fetchForumThreadDetail,
  setForumAcceptedReplyLive,
} from './community-api'
import {
  addReply,
  type CommunityState,
  createInitialCommunityState,
  loadCommunityState,
  saveCommunityState,
  setAcceptedReply,
} from './community-store'
import type { ForumReply, ThreadDetail } from './community-types'
import { type CommunityProblem, communityProblem } from './live/community-problem'
import { sendReaction, useOwnReactions } from './live/use-own-reactions'
import { reactToThread } from './reactions'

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
  const ownReactions = useOwnReactions(sourceMode === 'live')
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

  const reaction = thread
    ? (sourceMode === 'live' ? ownReactions : mockState.reactions)[thread.id]
    : undefined
  // The API refuses anyone else, so nobody else gets the button.
  const mayAccept =
    sourceMode === 'mock' || isModerator(user) || (user !== null && user.id === thread?.author?.id)

  const handleApiError = (err: unknown) => {
    const problem = communityProblem(err)
    if (problem === 'signin') setAuthPrompt(true)
    else setErrorText(problemLabels[problem])
  }

  const react = async (kind: ReactionKind | null) => {
    if (!thread) return
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const next = reactToThread(prev, thread.id, kind)
        saveCommunityState(next)
        return next
      })
      return
    }
    setAuthPrompt(false)
    setErrorText(null)
    try {
      await sendReaction(thread.id, kind, (change) =>
        setLiveThread((prev) => (prev ? change(prev) : prev)),
      )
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

  const postReply = async (
    rawBody: string,
    parentReplyId: string | null,
    attachments: CommunityAttachment[],
  ): Promise<boolean> => {
    const body = rawBody.trim()
    if (!thread || (!body && attachments.length === 0)) return false
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const { state: next } = addReply(prev, {
          threadId: thread.id,
          parentReplyId,
          body,
          attachments,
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
      const created = await createForumReplyLive(thread.id, {
        parentReplyId,
        body,
        attachmentIds: attachments.map(({ id }) => id),
      })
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
    reaction,
    canAccept: thread?.threadType === 'question' && mayAccept,
    loading,
    authPrompt,
    errorText,
    react,
    toggleAccepted,
    postReply,
  }
}
