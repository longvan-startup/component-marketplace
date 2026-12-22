import type { RealtimeEvent } from '@marketplace/shared'
import type { WebSocket } from 'ws'

export interface ChatHub {
  subscribe: (channelId: string, socket: WebSocket) => void
  unsubscribe: (channelId: string, socket: WebSocket) => void
  removeSocket: (socket: WebSocket) => void
  onlineCount: (channelId: string) => number
  broadcast: (channelId: string, event: RealtimeEvent) => void
  closeAll: () => void
}

/**
 * In-process WebSocket room hub for Live Chat (single-VM deployment, #430 Slice 3).
 * Tracks subscriptions and `onlineCount` in process RAM; horizontal multi-instance
 * scaling requires moving broadcast/presence to Redis pub/sub.
 */
export function createChatHub(): ChatHub {
  const rooms = new Map<string, Set<WebSocket>>()
  const socketChannels = new Map<WebSocket, Set<string>>()

  const subscribe = (channelId: string, socket: WebSocket): void => {
    let members = rooms.get(channelId)
    if (!members) {
      members = new Set<WebSocket>()
      rooms.set(channelId, members)
    }
    members.add(socket)

    let joined = socketChannels.get(socket)
    if (!joined) {
      joined = new Set<string>()
      socketChannels.set(socket, joined)
    }
    joined.add(channelId)
  }

  const unsubscribe = (channelId: string, socket: WebSocket): void => {
    const members = rooms.get(channelId)
    if (members) {
      members.delete(socket)
      if (members.size === 0) rooms.delete(channelId)
    }
    const joined = socketChannels.get(socket)
    if (joined) {
      joined.delete(channelId)
      if (joined.size === 0) socketChannels.delete(socket)
    }
  }

  const removeSocket = (socket: WebSocket): void => {
    const joined = socketChannels.get(socket)
    if (!joined) return
    for (const channelId of joined) {
      const members = rooms.get(channelId)
      if (members) {
        members.delete(socket)
        if (members.size === 0) rooms.delete(channelId)
      }
    }
    socketChannels.delete(socket)
  }

  const onlineCount = (channelId: string): number => rooms.get(channelId)?.size ?? 0

  const broadcast = (channelId: string, event: RealtimeEvent): void => {
    const members = rooms.get(channelId)
    if (!members || members.size === 0) return
    const payload = JSON.stringify(event)
    for (const socket of members) {
      if (socket.readyState === socket.OPEN) {
        socket.send(payload)
      }
    }
  }

  const closeAll = (): void => {
    for (const socket of socketChannels.keys()) {
      socket.close(1001, 'Server shutting down')
    }
    rooms.clear()
    socketChannels.clear()
  }

  return { subscribe, unsubscribe, removeSocket, onlineCount, broadcast, closeAll }
}
