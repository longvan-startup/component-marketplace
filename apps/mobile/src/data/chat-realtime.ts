import {
  type RealtimeCommand,
  type RealtimeEvent,
  realtimeCommandSchema,
  realtimeEventSchema,
} from '@marketplace/shared'

import { mapChatMessage } from './community-client'
import type { MobileChatMessage } from './community-types'

export type ChatSocketState = 'offline' | 'connecting' | 'live'

export function resolveChatWsUrl(apiBaseUrl: string): string {
  const normalized = apiBaseUrl.replace(/\/$/, '')
  if (normalized.startsWith('https://')) {
    return `wss://${normalized.slice('https://'.length)}/ws/chat`
  }
  if (normalized.startsWith('http://')) {
    return `ws://${normalized.slice('http://'.length)}/ws/chat`
  }
  throw new Error('API base URL must start with http:// or https://')
}

export function buildSubscribeCommand(channelId: string): string {
  const cmd: RealtimeCommand = realtimeCommandSchema.parse({ type: 'subscribe', channelId })
  return JSON.stringify(cmd)
}

export function buildResumeCommand(channelId: string, afterSeq: string): string {
  const cmd: RealtimeCommand = realtimeCommandSchema.parse({
    type: 'resume',
    channelId,
    afterSeq,
  })
  return JSON.stringify(cmd)
}

export function parseRealtimeEvent(raw: unknown): RealtimeEvent | null {
  try {
    const json = typeof raw === 'string' ? JSON.parse(raw) : raw
    const parsed = realtimeEventSchema.safeParse(json)
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function upsertRealtimeMessage(
  messages: readonly MobileChatMessage[],
  incoming: MobileChatMessage,
): MobileChatMessage[] {
  const exists = messages.some((m) => m.id === incoming.id)
  const next = exists
    ? messages.map((m) => (m.id === incoming.id ? incoming : m))
    : [...messages, incoming]

  return next.sort((a, b) => {
    if (a.seq && b.seq) {
      const diff = BigInt(a.seq) - BigInt(b.seq)
      return diff < 0n ? -1 : diff > 0n ? 1 : 0
    }
    return a.createdAt.localeCompare(b.createdAt)
  })
}

export function applyDeletedRealtimeMessage(
  messages: readonly MobileChatMessage[],
  messageId: string,
): MobileChatMessage[] {
  return messages.map((m) =>
    m.id === messageId ? { ...m, body: '[deleted]', isDeleted: true } : m,
  )
}

export function latestChannelSeq(
  messages: readonly MobileChatMessage[],
  channelId: string,
): string | null {
  let max: bigint | null = null
  for (const msg of messages) {
    if (msg.channelId !== channelId || !msg.seq) continue
    const val = BigInt(msg.seq)
    if (max === null || val > max) max = val
  }
  return max === null ? null : max.toString()
}

interface ConnectChatSocketOptions {
  apiBaseUrl: string
  channelId: string
  afterSeq: string | null
  onStatus: (status: ChatSocketState) => void
  onMessageCreated: (message: MobileChatMessage) => void
  onMessageDeleted: (messageId: string) => void
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function connectChatSocket(options: ConnectChatSocketOptions): () => void {
  if (!UUID_RE.test(options.channelId) || typeof WebSocket === 'undefined') {
    options.onStatus('offline')
    return () => undefined
  }

  let closed = false
  let socket: WebSocket | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let attempt = 0

  const open = () => {
    if (closed) return
    options.onStatus('connecting')
    try {
      socket = new WebSocket(resolveChatWsUrl(options.apiBaseUrl))
    } catch {
      options.onStatus('offline')
      return
    }

    socket.onopen = () => {
      if (closed || !socket) return
      attempt = 0
      options.onStatus('live')
      socket.send(buildSubscribeCommand(options.channelId))
      if (options.afterSeq) {
        socket.send(buildResumeCommand(options.channelId, options.afterSeq))
      }
    }

    socket.onmessage = (event) => {
      const parsed = parseRealtimeEvent(event.data)
      if (!parsed) return
      if (parsed.type === 'message.created') {
        options.onMessageCreated(mapChatMessage(parsed.message))
      } else if (parsed.type === 'message.deleted') {
        options.onMessageDeleted(parsed.messageId)
      }
    }

    socket.onerror = () => {
      options.onStatus('offline')
    }

    socket.onclose = () => {
      if (closed) return
      options.onStatus('offline')
      const delay = Math.min(15_000, 1500 * 2 ** attempt)
      attempt += 1
      timer = setTimeout(open, delay)
    }
  }

  open()

  return () => {
    closed = true
    if (timer) clearTimeout(timer)
    socket?.close()
  }
}
