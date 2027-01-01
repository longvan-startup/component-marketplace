'use client'

/**
 * One chat channel over REST, kept current by the `/ws/chat` socket. Where the host
 * has no WebSocket (production on Vercel answers 404), it reads again every few seconds.
 */
import type { CommunityAttachment } from '@marketplace/shared'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  applyChatDeletion,
  fetchChatChannels,
  fetchChatMessages,
  hasMessageGap,
  markChatReadLive,
  mergeChatMessage,
  sendChatMessageLive,
} from '../chat-api'
import { type ChatSocketHandle, type ChatSocketStatus, createChatSocket } from '../chat-socket'
import type { ChatChannel, ChatMessage } from '../community-types'
import { type CommunityProblem, communityProblem } from './community-problem'

const POLL_MS = 6_000
/** How far back one press looks for older messages about the open component. */
const OLDER_PAGES = 5

type ByChannel = Record<string, ChatMessage[]>

export function useLiveChat({
  enabled,
  open,
  initialChannels,
  initialMessages,
  chosenId,
}: {
  enabled: boolean
  /** False while another view covers the chat: nothing is read or connected then. */
  open: boolean
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
  /** Empty until a channel is chosen: the first one is used then. */
  chosenId: string
}) {
  const { user } = useNavSession()
  const signedIn = Boolean(user)
  const [channels, setChannels] = useState<ChatChannel[]>(() => [...(initialChannels ?? [])])
  const channelId = chosenId || (channels[0]?.id ?? '')
  const [byChannel, setByChannel] = useState<ByChannel>(() => {
    const first = initialMessages?.[0]
    return first ? { [first.channelId]: [...(initialMessages ?? [])] } : {}
  })
  const [hasOlder, setHasOlder] = useState<Record<string, boolean>>({})
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [status, setStatus] = useState<ChatSocketStatus>('connecting')
  const [loadFailed, setLoadFailed] = useState(false)
  const [problem, setProblem] = useState<CommunityProblem | null>(null)
  const socketRef = useRef<ChatSocketHandle | null>(null)
  const byChannelRef = useRef(byChannel)
  byChannelRef.current = byChannel
  const channelRef = useRef(channelId)
  channelRef.current = channelId
  const active = enabled && open && channelId !== ''

  const update = useCallback((id: string, change: (list: ChatMessage[]) => ChatMessage[]) => {
    setByChannel((prev) => ({ ...prev, [id]: change(prev[id] ?? []) }))
  }, [])

  const sync = useCallback(
    async (id: string) => {
      try {
        const { items, hasMore } = await fetchChatMessages(id)
        // After a gap the old part is dropped: keeping it would hide what is missing.
        const gap = hasMessageGap(byChannelRef.current[id] ?? [], items)
        update(id, (list) => items.reduce(mergeChatMessage, gap ? [] : list))
        setHasOlder((prev) => (id in prev && !gap ? prev : { ...prev, [id]: hasMore }))
        setLoadFailed(false)
      } catch {
        // Messages already on screen stay; only an empty channel says it failed.
        if (!byChannelRef.current[id]) setLoadFailed(true)
      }
    },
    [update],
  )

  useEffect(() => {
    if (!enabled || !open || channels.length > 0) return
    fetchChatChannels()
      .then(setChannels)
      .catch(() => setLoadFailed(true))
  }, [enabled, open, channels.length])

  useEffect(() => {
    if (!active) return
    void sync(channelId)
    socketRef.current?.setChannel(channelId, byChannelRef.current[channelId]?.at(-1)?.seq)
  }, [active, channelId, sync])

  useEffect(() => {
    if (!active) return
    const socket = createChatSocket({
      initialChannelId: channelRef.current,
      getLastSeq: (id) => byChannelRef.current[id]?.at(-1)?.seq,
      onStatus: setStatus,
      onReconnect: (id) => void sync(id),
      onEvent: (event) => {
        if (event.type === 'message.created') {
          update(event.channelId, (list) => mergeChatMessage(list, event.message))
        } else if (event.type === 'message.deleted') {
          update(event.channelId, (list) => applyChatDeletion(list, event.messageId))
        }
      },
    })
    socketRef.current = socket
    return () => {
      socket.close()
      socketRef.current = null
    }
  }, [active, sync, update])

  useEffect(() => {
    if (!active || status === 'connected') return
    const timer = window.setInterval(() => {
      if (!document.hidden) void sync(channelRef.current)
    }, POLL_MS)
    return () => window.clearInterval(timer)
  }, [active, status, sync])

  const lastSeq = byChannel[channelId]?.at(-1)?.seq
  useEffect(() => {
    if (active && signedIn && lastSeq) void markChatReadLive(channelId, lastSeq).catch(() => {})
  }, [active, signedIn, channelId, lastSeq])

  /** Reads back until something about `componentSlug` turns up, or one page without it. */
  const loadOlder = async (componentSlug?: string) => {
    if (loadingOlder) return
    setLoadingOlder(true)
    setProblem(null)
    try {
      let beforeSeq = byChannelRef.current[channelId]?.[0]?.seq
      for (let page = 0; beforeSeq && page < OLDER_PAGES; page += 1) {
        const { items, hasMore } = await fetchChatMessages(channelId, { beforeSeq })
        update(channelId, (list) => items.reduce(mergeChatMessage, list))
        setHasOlder((prev) => ({ ...prev, [channelId]: hasMore }))
        const found = items.some((item) => item.linkedComponentSlug === componentSlug)
        if (!hasMore || !componentSlug || found) break
        beforeSeq = items[0]?.seq
      }
    } catch (error) {
      setProblem(communityProblem(error))
    } finally {
      setLoadingOlder(false)
    }
  }

  const send = async (
    body: string,
    attachments: readonly CommunityAttachment[],
    linkedComponentSlug?: string,
  ): Promise<boolean> => {
    setProblem(null)
    try {
      const created = await sendChatMessageLive(channelId, {
        body,
        attachmentIds: attachments.map(({ id }) => id),
        linkedComponentSlug,
      })
      update(channelId, (list) => mergeChatMessage(list, created))
      return true
    } catch (error) {
      setProblem(communityProblem(error))
      return false
    }
  }

  return {
    channels,
    messages: byChannel[channelId],
    hasOlder: hasOlder[channelId] ?? false,
    loadingOlder,
    status,
    loadFailed,
    problem,
    clearProblem: () => setProblem(null),
    loadOlder,
    send,
  }
}
