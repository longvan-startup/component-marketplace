import type { IncomingMessage, Server } from 'node:http'
import type { Duplex } from 'node:stream'
import type { DatabaseHandle } from '@marketplace/db'
import { type RealtimeEvent, realtimeCommandSchema } from '@marketplace/shared'
import { type WebSocket, WebSocketServer } from 'ws'
import type { CommunityMedia } from '../community/attachments'
import type { ChatHub } from './hub'
import { activeChannelExists, listChatMessages } from './queries'

const CHAT_WS_PATH = '/ws/chat'
const MAX_RESUME_BATCH = 100

export interface AttachChatWebSocketOptions {
  hub: ChatHub
  getDb: () => DatabaseHandle | undefined
  media: CommunityMedia
  allowedOrigins: readonly string[]
}

function sendEvent(socket: WebSocket, event: RealtimeEvent): void {
  if (socket.readyState === socket.OPEN) {
    socket.send(JSON.stringify(event))
  }
}

function rejectUpgrade(socket: Duplex, statusCode: 403 | 404, message: string): void {
  socket.write(`HTTP/1.1 ${statusCode} ${message}\r\nConnection: close\r\n\r\n`)
  socket.destroy()
}

function isOriginAllowed(req: IncomingMessage, allowedOrigins: readonly string[]): boolean {
  if (allowedOrigins.length === 0) return true
  const origin = req.headers.origin
  if (!origin) return false
  return allowedOrigins.includes(origin)
}

/**
 * Attaches the `/ws/chat` WebSocket server to an `http.Server`.
 * Validates `Origin` against `CORS_ORIGINS` when configured and speaks the
 * RFC-01 `realtimeCommandSchema` / `realtimeEventSchema` protocol.
 */
export function attachChatWebSocket(
  server: Server,
  options: AttachChatWebSocketOptions,
): WebSocketServer {
  const { hub, getDb, media, allowedOrigins } = options
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 })

  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url ?? '').split('?', 1)[0]
    if (pathname !== CHAT_WS_PATH && pathname !== `/api${CHAT_WS_PATH}`) {
      rejectUpgrade(socket, 404, 'Not Found')
      return
    }
    if (!isOriginAllowed(req, allowedOrigins)) {
      rejectUpgrade(socket, 403, 'Forbidden')
      return
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req)
    })
  })

  wss.on('connection', (ws) => {
    ws.on('close', () => {
      hub.removeSocket(ws)
    })
    ws.on('error', () => {
      hub.removeSocket(ws)
    })

    ws.on('message', async (raw) => {
      let json: unknown
      try {
        json = JSON.parse(raw.toString())
      } catch {
        sendEvent(ws, {
          type: 'error',
          code: 'INVALID_JSON',
          message: 'WebSocket message must be valid JSON',
        })
        return
      }

      const parsed = realtimeCommandSchema.safeParse(json)
      if (!parsed.success) {
        sendEvent(ws, {
          type: 'error',
          code: 'INVALID_COMMAND',
          message: 'Invalid realtime command payload',
        })
        return
      }

      const command = parsed.data
      if (command.type === 'unsubscribe') {
        hub.unsubscribe(command.channelId, ws)
        return
      }

      const db = getDb()
      if (!db) {
        sendEvent(ws, {
          type: 'error',
          code: 'DATABASE_UNCONFIGURED',
          message: 'Chat storage is unavailable',
        })
        return
      }

      if (command.type === 'subscribe') {
        const exists = await activeChannelExists(db, command.channelId)
        if (!exists) {
          sendEvent(ws, {
            type: 'error',
            code: 'NOT_FOUND',
            message: 'Channel not found',
          })
          return
        }
        hub.subscribe(command.channelId, ws)
        return
      }

      // command.type === 'resume': replays only messages with seq > afterSeq.
      const result = await listChatMessages(db, media, command.channelId, {
        afterSeq: command.afterSeq,
        limit: MAX_RESUME_BATCH,
      })
      if (!result) {
        sendEvent(ws, {
          type: 'error',
          code: 'NOT_FOUND',
          message: 'Channel not found',
        })
        return
      }
      hub.subscribe(command.channelId, ws)
      for (const message of result.items) {
        sendEvent(ws, {
          type: 'message.created',
          channelId: command.channelId,
          message,
        })
      }
    })
  })

  return wss
}
