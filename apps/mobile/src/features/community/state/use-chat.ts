/** The live chat room of the hub: channel, messages, socket and sending. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  fetchChannels,
  fetchMessages,
  markRead,
  sendMessage,
} from '../../../data/community/chat/chat-api'
import { applyDeletion, mergeMessage, messagesOf } from '../../../data/community/chat/chat-messages'
import { chatSocketUrl, createChatSocket } from '../../../data/community/chat/chat-socket'
import { addDemoMessage, demoAuthor } from '../../../data/community/demo-state'
import { SEED_CHANNELS } from '../../../data/community/seeds/chat'
import type { ChatChannel, ChatMessage } from '../../../data/community/types'
import { ApiClientError } from '../../../data/http/api-client'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useCommunity } from './community-context'

export function useChat() {
  const { live, api, demo, changeDemo } = useCommunity()
  const { locale } = useLocale()
  const [liveChannel, setLiveChannel] = useState<ChatChannel>()
  const [liveMessages, setLiveMessages] = useState<readonly ChatMessage[]>([])
  const [notice, setNotice] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const latest = useRef(liveMessages)
  latest.current = liveMessages

  const channel = live ? liveChannel : SEED_CHANNELS[0]
  const channelId = liveChannel?.id

  useEffect(() => {
    if (!live) return
    let active = true
    fetchChannels(api)
      .then((items) => {
        if (active) setLiveChannel(items[0])
      })
      .catch(() => {
        if (active) setLoadFailed(true)
      })
    return () => {
      active = false
    }
  }, [live, api])

  const sync = useCallback(
    async (id: string) => {
      try {
        const { items } = await fetchMessages(id, api)
        setLiveMessages((current) => current.reduce(mergeMessage, items))
        const last = items.at(-1)
        /* only signed-in readers have a read mark */
        if (last) markRead(id, last.seq, api).catch(() => undefined)
      } catch {
        setLoadFailed(true)
      }
    },
    [api],
  )

  useEffect(() => {
    if (!live || !channelId) return
    void sync(channelId)
    const socket = createChatSocket({
      url: chatSocketUrl(api.baseUrl),
      channelId,
      getLastSeq: () => latest.current.at(-1)?.seq,
      onReconnect: (id) => void sync(id),
      onEvent: (event) => {
        if (event.type === 'message.created' && event.channelId === channelId) {
          setLiveMessages((current) => mergeMessage(current, event.message))
        } else if (event.type === 'message.deleted') {
          setLiveMessages((current) => applyDeletion(current, event.messageId))
        }
      },
    })
    return () => socket.close()
  }, [live, api, channelId, sync])

  const demoMessages = useMemo(
    () => (channel ? messagesOf(demo.messages, channel.id) : []),
    [demo.messages, channel],
  )

  /** False when nothing was sent, so the draft stays. */
  const send = async (
    draft: string,
    attachments: CommunityAttachment[],
    linkedComponentSlug?: string,
  ): Promise<boolean> => {
    const body = draft.trim()
    if (!channel || (!body && attachments.length === 0)) return false
    if (!live) {
      const author = demoAuthor(communityCopy[locale].guestAuthor)
      changeDemo((state) =>
        addDemoMessage(state, {
          channelId: channel.id,
          body,
          attachments,
          linkedComponentSlug,
          author,
        }),
      )
      setNotice(true)
      return true
    }
    setAuthPrompt(false)
    try {
      const sent = await sendMessage(
        channel.id,
        { body, linkedComponentSlug, attachmentIds: attachments.map(({ id }) => id) },
        api,
      )
      setLiveMessages((current) => mergeMessage(current, sent))
      return true
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) setAuthPrompt(true)
      return false
    }
  }

  return {
    channel,
    messages: live ? liveMessages : demoMessages,
    notice: notice && !live,
    authPrompt,
    loadFailed,
    send,
  }
}
export type Chat = ReturnType<typeof useChat>
