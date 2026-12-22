import { useCallback, useEffect, useRef, useState } from 'react'

import {
  applyDeletedRealtimeMessage,
  type ChatSocketState,
  connectChatSocket,
  latestChannelSeq,
  upsertRealtimeMessage,
} from '../data/chat-realtime'
import {
  fetchChatChannels,
  fetchChatMessages,
  fetchForumThreadDetail,
  fetchForumThreads,
  markChatRead,
  postChatMessage,
} from '../data/community-client'
import {
  SEED_MOBILE_CHANNELS,
  SEED_MOBILE_MESSAGES,
  SEED_MOBILE_THREADS,
} from '../data/community-fixtures'
import {
  appendChatMessage,
  appendThreadReply,
  clearChannelUnread,
  prependThread,
  toggleThreadUpvote,
} from '../data/community-logic'
import type {
  ForumCategorySlug,
  MobileAuthor,
  MobileChatChannel,
  MobileChatMessage,
  MobileThread,
} from '../data/community-types'
import { readSessionToken } from '../session-token'

export function useCommunityState(apiBaseUrl: string, currentAuthor: MobileAuthor) {
  const [threads, setThreads] = useState<MobileThread[]>([...SEED_MOBILE_THREADS])
  const [channels, setChannels] = useState<MobileChatChannel[]>([...SEED_MOBILE_CHANNELS])
  const [messages, setMessages] = useState<MobileChatMessage[]>([...SEED_MOBILE_MESSAGES])
  const [activeChannelId, setActiveChannelId] = useState<string>(
    SEED_MOBILE_CHANNELS[0]?.id ?? 'chan-general',
  )
  const [communityMode, setCommunityMode] = useState<'live' | 'demo'>('demo')
  const [socketState, setSocketState] = useState<ChatSocketState>('offline')
  const messagesRef = useRef<MobileChatMessage[]>(messages)
  messagesRef.current = messages
  const reconnectRef = useRef<(() => void) | null>(null)

  const syncCommunity = useCallback(async () => {
    try {
      const token = await readSessionToken().catch(() => null)
      const [liveThreads, liveChannels] = await Promise.all([
        fetchForumThreads(apiBaseUrl),
        fetchChatChannels(apiBaseUrl, token),
      ])
      setThreads(liveThreads)
      if (liveChannels.length > 0) {
        setChannels(liveChannels)
        const firstId = liveChannels[0]?.id
        if (firstId) {
          setActiveChannelId(firstId)
          const liveMsgs = await fetchChatMessages(apiBaseUrl, firstId)
          setMessages(liveMsgs)
        }
      }
      setCommunityMode('live')
    } catch {
      setCommunityMode('demo')
      setSocketState('offline')
    }
  }, [apiBaseUrl])

  useEffect(() => {
    void syncCommunity()
  }, [syncCommunity])

  useEffect(() => {
    if (communityMode !== 'live') {
      setSocketState('offline')
      reconnectRef.current = null
      return
    }
    const start = () =>
      connectChatSocket({
        apiBaseUrl,
        channelId: activeChannelId,
        afterSeq: latestChannelSeq(messagesRef.current, activeChannelId),
        onStatus: setSocketState,
        onMessageCreated: (incoming) => {
          setMessages((prev) => upsertRealtimeMessage(prev, incoming))
        },
        onMessageDeleted: (messageId) => {
          setMessages((prev) => applyDeletedRealtimeMessage(prev, messageId))
        },
      })
    let cleanup = start()
    reconnectRef.current = () => {
      cleanup()
      cleanup = start()
    }
    return () => {
      reconnectRef.current = null
      cleanup()
    }
  }, [activeChannelId, apiBaseUrl, communityMode])

  const selectChannel = useCallback(
    (channelId: string) => {
      setActiveChannelId(channelId)
      setChannels((prev) => clearChannelUnread(prev, channelId))
      if (communityMode !== 'live') return
      void fetchChatMessages(apiBaseUrl, channelId)
        .then(async (liveMsgs) => {
          setMessages((prev) => {
            const others = prev.filter((m) => m.channelId !== channelId)
            return [...others, ...liveMsgs]
          })
          const seq = latestChannelSeq(liveMsgs, channelId)
          const token = await readSessionToken().catch(() => null)
          if (seq && token) await markChatRead(apiBaseUrl, channelId, seq, token).catch(() => false)
        })
        .catch(() => undefined)
    },
    [apiBaseUrl, communityMode],
  )

  const openThreadDetail = useCallback(
    (threadId: string) => {
      if (communityMode !== 'live') return
      void fetchForumThreadDetail(apiBaseUrl, threadId)
        .then((detail) => {
          setThreads((prev) => prev.map((t) => (t.id === detail.id ? detail : t)))
        })
        .catch(() => undefined)
    },
    [apiBaseUrl, communityMode],
  )

  const upvoteThread = useCallback(
    (id: string) => setThreads((prev) => toggleThreadUpvote(prev, id)),
    [],
  )
  const replyThread = useCallback(
    (id: string, body: string) =>
      setThreads((prev) => appendThreadReply(prev, id, body, currentAuthor)),
    [currentAuthor],
  )
  const createThread = useCallback(
    (input: { title: string; body: string; categorySlug: ForumCategorySlug }) =>
      setThreads((prev) =>
        prependThread(prev, { ...input, componentSlug: null, author: currentAuthor }),
      ),
    [currentAuthor],
  )

  const sendMessage = useCallback(
    (channelId: string, body: string) => {
      if (communityMode === 'live') {
        void readSessionToken()
          .then((token) =>
            token ? postChatMessage(apiBaseUrl, channelId, body, token) : Promise.reject(),
          )
          .then((saved) => setMessages((prev) => upsertRealtimeMessage(prev, saved)))
          .catch(() => {
            setMessages((prev) => appendChatMessage(prev, channelId, body, currentAuthor))
          })
        return
      }
      setMessages((prev) => appendChatMessage(prev, channelId, body, currentAuthor))
    },
    [apiBaseUrl, communityMode, currentAuthor],
  )

  const reconnectChat = useCallback(() => {
    if (communityMode === 'demo') {
      void syncCommunity()
    } else {
      reconnectRef.current?.()
    }
  }, [communityMode, syncCommunity])

  return {
    threads,
    channels,
    messages,
    activeChannelId,
    communityMode,
    socketState,
    selectChannel,
    openThreadDetail,
    upvoteThread,
    replyThread,
    createThread,
    sendMessage,
    reconnectChat,
  }
}
