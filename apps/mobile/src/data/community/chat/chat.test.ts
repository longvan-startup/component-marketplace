import { describe, expect, test } from 'bun:test'
import type { RealtimeEvent } from '@marketplace/shared'

import { SEED_CHANNELS, SEED_MESSAGES } from '../seeds/chat'
import type { ChatMessage } from '../types'
import { fetchMessages, sendMessage } from './chat-api'
import { applyDeletion, compareSeq, isFollowUp, mergeMessage } from './chat-messages'
import { chatSocketUrl, createChatSocket } from './chat-socket'

const [first, second] = SEED_MESSAGES
const [room, other] = SEED_CHANNELS
if (!first || !second || !room || !other) throw new Error('seeds are missing')

describe('chat messages', () => {
  test('order follows the big sequence number, not the text', () => {
    expect(compareSeq('9', '10')).toBe(-1)
    expect(compareSeq('9007199254740993', '9007199254740992')).toBe(1)
    const merged = mergeMessage([second], first)
    expect(merged.map(({ seq }) => seq)).toEqual(['101', '102'])
    expect(mergeMessage(merged, { ...first, body: 'x' })).toHaveLength(2)
  })

  test('a deleted message keeps its place without its text', () => {
    const [gone] = applyDeletion([first, second], first.id)
    expect(gone).toMatchObject({ id: first.id, body: '', isDeleted: true })
  })

  test('follow-ups are the same author within five minutes', () => {
    const at = (minutes: number): ChatMessage => ({
      ...first,
      createdAt: new Date(Date.parse(first.createdAt) + minutes * 60_000).toISOString(),
    })
    expect(isFollowUp(first, at(4))).toBe(true)
    expect(isFollowUp(first, at(6))).toBe(false)
    expect(isFollowUp(first, { ...at(1), author: second.author })).toBe(false)
    expect(isFollowUp(undefined, first)).toBe(false)
  })
})

describe('chat api', () => {
  test('sorts a page and gives a sent message its own id', async () => {
    const bodies: string[] = []
    const fetchImpl = (async (_: string, init: RequestInit) => {
      if (init.method) bodies.push(String(init.body))
      const body = init.method ? { message: first } : { items: [second, first], hasMore: false }
      return new Response(JSON.stringify(body))
    }) as unknown as typeof fetch
    const options = { baseUrl: 'https://api.test', fetchImpl }
    expect((await fetchMessages(room.id, options)).items[0]?.id).toBe(first.id)
    await sendMessage(room.id, { body: 'hi' }, options)
    expect(JSON.parse(bodies[0] ?? '').clientMessageId).toMatch(/^[0-9a-f-]{14}4[0-9a-f-]{21}$/)
  })
})

describe('chat socket', () => {
  function open(events: RealtimeEvent[] = [], reconnects: string[] = []) {
    const sockets: { sent: unknown[]; fake: WebSocket }[] = []
    const handle = createChatSocket({
      url: 'wss://api.test/ws/chat',
      channelId: room?.id ?? '',
      getLastSeq: () => '102',
      onEvent: (event) => events.push(event),
      onReconnect: (id) => reconnects.push(id),
      create: () => {
        const sent: unknown[] = []
        const fake = {
          readyState: 1,
          send: (text: string) => sent.push(JSON.parse(text)),
          close: () => undefined,
        } as unknown as WebSocket
        sockets.push({ sent, fake })
        return fake
      },
    })
    return { handle, sockets }
  }

  test('the address follows the api', () => {
    expect(chatSocketUrl('https://luva.test/api/')).toBe('wss://luva.test/api/ws/chat')
    expect(chatSocketUrl('http://10.0.2.2:4000')).toBe('ws://10.0.2.2:4000/ws/chat')
  })

  test('subscribes, passes on valid events only, and moves between rooms', () => {
    const events: RealtimeEvent[] = []
    const { handle, sockets } = open(events)
    const socket = sockets[0]
    if (!socket) throw new Error('no socket')
    socket.fake.onopen?.(new Event('open'))
    const say = (data: string) => socket.fake.onmessage?.({ data } as MessageEvent)
    say('not json')
    say('{"type":"unknown"}')
    say(JSON.stringify({ type: 'message.created', channelId: room.id, message: first }))
    handle.setChannel(other.id)
    handle.close()
    expect(events.map(({ type }) => type)).toEqual(['message.created'])
    expect(socket.sent).toEqual([
      { type: 'subscribe', channelId: room.id },
      { type: 'unsubscribe', channelId: room.id },
      { type: 'subscribe', channelId: other.id },
      { type: 'unsubscribe', channelId: other.id },
    ])
  })
})
