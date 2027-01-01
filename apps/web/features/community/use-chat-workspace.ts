'use client'

/** The Live Chat workspace across the `live` API and the `mock` local store. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useEffect, useMemo, useState } from 'react'
import type { ApiMode } from '../catalog/catalog-source'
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
import { useLiveChat } from './live/use-live-chat'

const NO_MESSAGES: readonly ChatMessage[] = []

export function useChatWorkspace({
  sourceMode,
  open = true,
  initialChannels,
  initialMessages,
  initialChannelSlug,
  guestAuthorName,
}: {
  sourceMode: ApiMode
  /** Whether the chat is on screen. A hidden chat does not use the network. */
  open?: boolean
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
  initialChannelSlug?: string
  guestAuthorName: string
}) {
  const isLive = sourceMode === 'live'
  const [mockState, setMockState] = useState<CommunityState>(() => createInitialCommunityState())
  const [notice, setNotice] = useState(false)
  const [chosenId, setChosenId] = useState<string>(() => {
    const list = isLive ? (initialChannels ?? []) : listChatChannels()
    const matched = initialChannelSlug ? list.find((c) => c.slug === initialChannelSlug) : undefined
    return matched?.id ?? list[0]?.id ?? ''
  })
  const live = useLiveChat({
    enabled: isLive,
    open,
    initialChannels,
    initialMessages,
    chosenId,
  })

  useEffect(() => {
    if (!isLive) setMockState(loadCommunityState())
  }, [isLive])

  const channels = useMemo(
    () => (isLive ? live.channels : listChatChannels()),
    [isLive, live.channels],
  )
  const activeChannel = channels.find((c) => c.id === chosenId) ?? channels[0]

  const messages = useMemo(() => {
    if (!activeChannel) return NO_MESSAGES
    if (isLive) return live.messages ?? NO_MESSAGES
    return messagesForChannel(mockState.messages, activeChannel.id)
  }, [isLive, activeChannel, live.messages, mockState.messages])

  const sendMessage = async (
    rawBody: string,
    attachments: CommunityAttachment[],
    linkedComponentSlug?: string,
  ): Promise<boolean> => {
    const body = rawBody.trim()
    if (!activeChannel || (!body && attachments.length === 0)) return false
    if (isLive) return live.send(body, attachments, linkedComponentSlug)
    setMockState((prev) => {
      const { state: next } = appendChatMessage(prev, {
        channelId: activeChannel.id,
        body,
        attachments,
        linkedComponentSlug,
        author: { id: '10000000-0000-4000-8000-000000000099', name: guestAuthorName },
      })
      saveCommunityState(next)
      return next
    })
    setNotice(true)
    return true
  }

  return {
    channels,
    activeChannel,
    messages,
    hasOlder: live.hasOlder,
    loadingOlder: live.loadingOlder,
    loadOlder: live.loadOlder,
    wsStatus: live.status,
    notice,
    authPrompt: live.problem === 'signin',
    problem: live.problem,
    loadFailed: live.loadFailed,
    selectChannel: (id: string) => {
      setChosenId(id)
      setNotice(false)
      live.clearProblem()
    },
    sendMessage,
  }
}
