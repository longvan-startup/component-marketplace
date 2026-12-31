/**
 * Browser WebSocket manager for `/ws/chat` (PR #435, RFC-01).
 * Handles subscribe, unsubscribe, reconnect backoff, `resume` with `afterSeq`,
 * and Zod validation of every inbound `realtimeEventSchema` frame.
 */
import { type RealtimeCommand, type RealtimeEvent, realtimeEventSchema } from '@marketplace/shared'
import { resolveApiBaseUrl } from '@marketplace/web-kit/lib/api-client'

export type ChatSocketStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline'

const BACKOFF_MS = [1_000, 2_000, 4_000, 8_000, 15_000] as const
/** A host that never accepted the socket has none, so stop asking. */
const MAX_FIRST_ATTEMPTS = 3

/** Resolves the browser WebSocket URL for `/ws/chat` from `resolveApiBaseUrl`. */
export function resolveChatWsUrl(
  publicApiUrl: string | null = process.env.NEXT_PUBLIC_API_URL ?? null,
  pageOrigin?: string,
): string {
  const base = resolveApiBaseUrl('browser', {
    publicApiUrl: publicApiUrl || undefined,
    internalApiUrl: undefined,
  }).replace(/\/$/, '')
  if (/^https?:\/\//i.test(base)) {
    return `${base.replace(/^http/i, 'ws')}/ws/chat`
  }
  const origin =
    pageOrigin ?? (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')
  const wsOrigin = origin.replace(/^http/i, 'ws').replace(/\/$/, '')
  const prefix = base.startsWith('/') ? base : `/${base}`
  return `${wsOrigin}${prefix}/ws/chat`
}

export interface ChatSocketHandle {
  setChannel: (channelId: string, lastSeq?: string) => void
  close: () => void
}

export function createChatSocket(options: {
  initialChannelId: string
  getLastSeq: (channelId: string) => string | undefined
  onEvent: (event: RealtimeEvent) => void
  onReconnect: (channelId: string) => void
  onStatus: (status: ChatSocketStatus) => void
  url?: string
}): ChatSocketHandle {
  let activeChannelId = options.initialChannelId
  let socket: WebSocket | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let attempt = 0
  let closed = false
  let hasConnectedOnce = false

  const send = (cmd: RealtimeCommand) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(cmd))
    }
  }

  const clearTimer = () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  const connect = () => {
    if (closed || typeof WebSocket === 'undefined') return
    options.onStatus(hasConnectedOnce ? 'reconnecting' : 'connecting')
    const ws = new WebSocket(options.url ?? resolveChatWsUrl())
    socket = ws

    ws.addEventListener('open', () => {
      if (closed) {
        ws.close()
        return
      }
      const isReconnect = hasConnectedOnce
      hasConnectedOnce = true
      attempt = 0
      options.onStatus('connected')
      if (!activeChannelId) return
      const lastSeq = options.getLastSeq(activeChannelId)
      if (isReconnect && lastSeq) {
        send({ type: 'resume', channelId: activeChannelId, afterSeq: lastSeq })
        options.onReconnect(activeChannelId)
      } else {
        send({ type: 'subscribe', channelId: activeChannelId })
      }
    })

    ws.addEventListener('message', (ev) => {
      try {
        const parsed = realtimeEventSchema.safeParse(JSON.parse(String(ev.data)))
        if (parsed.success) options.onEvent(parsed.data)
      } catch {}
    })

    ws.addEventListener('close', () => {
      if (closed) return
      const delay = BACKOFF_MS[Math.min(attempt, BACKOFF_MS.length - 1)] ?? 15_000
      attempt += 1
      if (!hasConnectedOnce && attempt >= MAX_FIRST_ATTEMPTS) {
        options.onStatus('offline')
        return
      }
      options.onStatus('reconnecting')
      clearTimer()
      reconnectTimer = setTimeout(connect, delay)
    })

    ws.addEventListener('error', () => {
      ws.close()
    })
  }

  connect()

  return {
    setChannel(nextChannelId: string, lastSeq?: string) {
      if (nextChannelId === activeChannelId) return
      const prev = activeChannelId
      activeChannelId = nextChannelId
      if (prev) send({ type: 'unsubscribe', channelId: prev })
      if (!nextChannelId) return
      if (lastSeq) {
        send({ type: 'resume', channelId: nextChannelId, afterSeq: lastSeq })
      } else {
        send({ type: 'subscribe', channelId: nextChannelId })
      }
    },
    close() {
      closed = true
      clearTimer()
      if (activeChannelId) send({ type: 'unsubscribe', channelId: activeChannelId })
      socket?.close()
      socket = null
      options.onStatus('offline')
    },
  }
}
