/** WebSocket of the live chat: subscribe, reconnect with backoff, resume from the last message. */
import { type RealtimeCommand, type RealtimeEvent, realtimeEventSchema } from '@marketplace/shared'

const BACKOFF_MS = [1_000, 2_000, 4_000, 8_000, 15_000] as const
const OPEN = 1

export interface ChatSocket {
  setChannel: (channelId: string, lastSeq?: string) => void
  close: () => void
}

interface ChatSocketOptions {
  url: string
  channelId: string
  getLastSeq: (channelId: string) => string | undefined
  onEvent: (event: RealtimeEvent) => void
  /** the channel may have missed messages while the socket was down */
  onReconnect: (channelId: string) => void
  create?: (url: string) => WebSocket
}

export function chatSocketUrl(apiBaseUrl: string): string {
  return `${apiBaseUrl.replace(/\/$/, '').replace(/^http/i, 'ws')}/ws/chat`
}

export function createChatSocket(options: ChatSocketOptions): ChatSocket {
  let channel = options.channelId
  let socket: WebSocket | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let attempt = 0
  let closed = false
  let connectedOnce = false

  const send = (command: RealtimeCommand) => {
    if (socket?.readyState === OPEN) socket.send(JSON.stringify(command))
  }
  const join = (channelId: string, afterSeq: string | undefined) =>
    send(afterSeq ? { type: 'resume', channelId, afterSeq } : { type: 'subscribe', channelId })

  const connect = () => {
    if (closed) return
    const current = options.create?.(options.url) ?? new WebSocket(options.url)
    socket = current
    current.onopen = () => {
      if (closed) return current.close()
      const lastSeq = connectedOnce ? options.getLastSeq(channel) : undefined
      connectedOnce = true
      attempt = 0
      join(channel, lastSeq)
      if (lastSeq) options.onReconnect(channel)
    }
    current.onmessage = (event) => {
      try {
        const parsed = realtimeEventSchema.safeParse(JSON.parse(String(event.data)))
        if (parsed.success) options.onEvent(parsed.data)
      } catch {
        /* not JSON, so not one of ours */
      }
    }
    current.onclose = () => {
      if (closed) return
      const delay = BACKOFF_MS[Math.min(attempt, BACKOFF_MS.length - 1)]
      attempt += 1
      clearTimeout(timer)
      timer = setTimeout(connect, delay)
    }
    current.onerror = () => current.close()
  }
  connect()

  return {
    setChannel(next, lastSeq) {
      if (next === channel) return
      send({ type: 'unsubscribe', channelId: channel })
      channel = next
      join(next, lastSeq)
    },
    close() {
      closed = true
      clearTimeout(timer)
      send({ type: 'unsubscribe', channelId: channel })
      socket?.close()
      socket = null
    },
  }
}
