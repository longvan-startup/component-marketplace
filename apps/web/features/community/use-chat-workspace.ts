'use client'

import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
/**
 * Stateful hook driving the Community Live Chat workspace across both `live`
 * (REST + `/ws/chat` WebSocket with subscribe/resume/tombstone sync) and `mock`
 * preview modes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ApiMode } from '../catalog/catalog-source'
import {
  applyChatDeletion,
  fetchChatChannels,
  fetchChatMessages,
  markChatReadLive,
  mergeChatMessage,
  sendChatMessageLive,
} from './chat-api'
import { type ChatSocketHandle, type ChatSocketStatus, createChatSocket } from './chat-socket'
import {
  appendChatMessage,
  type CommunityState,
  createInitialCommunityState,
  listChatChannels,
  loadCommunityState,
  messagesForChannel,
  saveCommunityState,
} from './community-store'
import type { ChatChannel, ChatMessage } from './community-types'

export function useChatWorkspace({
  sourceMode,
  initialChannels,
  initialMessages,
  initialChannelSlug,
  guestAuthorName,
}: {
  sourceMode: ApiMode
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
  initialChannelSlug?: string
  guestAuthorName: string
}) {
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [liveChannels, setLiveChannels] = useState<ChatChannel[]>(() => [
    ...(initialChannels ?? []),
  ])
  const [liveByChannel, setLiveByChannel] = useState<Record<string, ChatMessage[]>>(() => {
    const firstId = initialChannels?.[0]?.id
    return firstId && initialMessages ? { [firstId]: [...initialMessages] } : {}
  })
  const [wsStatus, setWsStatus] = useState<ChatSocketStatus>('connecting')
  const [activeId, setActiveId] = useState<string>(() => {
    const list = sourceMode === 'live' ? (initialChannels ?? []) : listChatChannels()
    const matched = initialChannelSlug ? list.find((c) => c.slug === initialChannelSlug) : undefined
    return matched?.id ?? list[0]?.id ?? ''
  })
  const [notice, setNotice] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const socketRef = useRef<ChatSocketHandle | null>(null)
  const byChannelRef = useRef(liveByChannel)
  byChannelRef.current = liveByChannel

  const channels = useMemo(
    () => (sourceMode === 'live' ? liveChannels : listChatChannels()),
    [sourceMode, liveChannels],
  )
  const activeChannel = useMemo(
    () => channels.find((c) => c.id === activeId) ?? channels[0],
    [channels, activeId],
  )

  const syncChannelMessages = useCallback(async (channelId: string) => {
    try {
      const res = await fetchChatMessages(channelId)
      setLiveByChannel((prev) => ({ ...prev, [channelId]: res.items }))
      const last = res.items[res.items.length - 1]
      if (last) void markChatReadLive(channelId, last.seq).catch(() => {})
    } catch {
      setLoadFailed(true)
    }
  }, [])

  useEffect(() => {
    if (sourceMode === 'mock') {
      setMockState(loadCommunityState())
      return
    }
    if (liveChannels.length > 0) return
    void fetchChatChannels()
      .then((items) => {
        setLiveChannels(items)
        if (items[0] && !activeId) setActiveId(items[0].id)
      })
      .catch(() => setLoadFailed(true))
  }, [sourceMode, liveChannels.length, activeId])

  useEffect(() => {
    if (sourceMode !== 'live' || !activeChannel) return
    if (!byChannelRef.current[activeChannel.id]) {
      void syncChannelMessages(activeChannel.id)
    }
    const lastSeq = byChannelRef.current[activeChannel.id]?.at(-1)?.seq
    if (!socketRef.current) {
      socketRef.current = createChatSocket({
        initialChannelId: activeChannel.id,
        getLastSeq: (cid) => byChannelRef.current[cid]?.at(-1)?.seq,
        onStatus: setWsStatus,
        onReconnect: (cid) => void syncChannelMessages(cid),
        onEvent: (event) => {
          if (event.type === 'message.created') {
            setLiveByChannel((prev) => ({
              ...prev,
              [event.channelId]: mergeChatMessage(prev[event.channelId] ?? [], event.message),
            }))
          } else if (event.type === 'message.deleted') {
            setLiveByChannel((prev) => ({
              ...prev,
              [event.channelId]: applyChatDeletion(prev[event.channelId] ?? [], event.messageId),
            }))
          }
        },
      })
    } else {
      socketRef.current.setChannel(activeChannel.id, lastSeq)
    }
  }, [sourceMode, activeChannel, syncChannelMessages])

  useEffect(() => {
    return () => {
      socketRef.current?.close()
      socketRef.current = null
    }
  }, [])

  const messages = useMemo(
    () =>
      !activeChannel
        ? []
        : sourceMode === 'live'
          ? (liveByChannel[activeChannel.id] ?? [])
          : messagesForChannel(mockState.messages, activeChannel.id),
    [sourceMode, activeChannel, liveByChannel, mockState.messages],
  )

  const sendMessage = async (rawBody: string, linkedComponentSlug?: string): Promise<boolean> => {
    const body = rawBody.trim()
    if (!activeChannel || !body) return false
    if (sourceMode === 'mock') {
      setMockState((prev) => {
        const { state: next } = appendChatMessage(prev, {
          channelId: activeChannel.id,
          body,
          linkedComponentSlug,
          author: { id: '10000000-0000-4000-8000-000000000099', name: guestAuthorName },
        })
        saveCommunityState(next)
        return next
      })
      setNotice(true)
      return true
    }
    setAuthPrompt(false)
    try {
      const created = await sendChatMessageLive(activeChannel.id, {
        body,
        linkedComponentSlug,
      })
      setLiveByChannel((prev) => ({
        ...prev,
        [activeChannel.id]: mergeChatMessage(prev[activeChannel.id] ?? [], created),
      }))
      return true
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) setAuthPrompt(true)
      return false
    }
  }

  return {
    channels,
    activeChannel,
    messages,
    wsStatus,
    notice,
    authPrompt,
    loadFailed,
    selectChannel: (id: string) => {
      setActiveId(id)
      setNotice(false)
    },
    sendMessage,
  }
}
