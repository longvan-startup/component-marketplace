import { describe, expect, test } from 'bun:test'
import { SEED_CHANNELS, SEED_MESSAGES } from '../../mocks/community-chat'
import {
  applyChatDeletion,
  fetchChatChannels,
  fetchChatMessages,
  mergeChatMessage,
  sendChatMessageLive,
} from './chat-api'
import { resolveChatWsUrl } from './chat-socket'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('community Live Chat REST + WS helpers', () => {
  test('resolves ws:// and wss:// URLs cleanly for explicit and relative API bases', () => {
    expect(resolveChatWsUrl('http://localhost:4000')).toBe('ws://localhost:4000/ws/chat')
    expect(resolveChatWsUrl('https://api.luva.ui/')).toBe('wss://api.luva.ui/ws/chat')
    expect(resolveChatWsUrl(null, 'https://luva.ui')).toBe('wss://luva.ui/api/ws/chat')
    expect(resolveChatWsUrl(null, 'http://localhost:3000')).toBe('ws://localhost:3000/api/ws/chat')
  })

  test('orders messages by BigInt(seq) including values past Number.MAX_SAFE_INTEGER and dedupes', () => {
    const base = SEED_MESSAGES[0]
    if (!base) throw new Error('Missing seed chat message')
    const msgA = { ...base, id: '60000000-0000-4000-8000-000000000001', seq: '9007199254740993' }
    const msgB = { ...base, id: '60000000-0000-4000-8000-000000000002', seq: '9007199254740995' }
    const msgC = { ...base, id: '60000000-0000-4000-8000-000000000003', seq: '9007199254740994' }

    const merged1 = mergeChatMessage([msgB, msgA], msgC)
    expect(merged1.map((m) => m.seq)).toEqual([
      '9007199254740993',
      '9007199254740994',
      '9007199254740995',
    ])

    const deduped = mergeChatMessage(merged1, { ...msgC, body: 'updated' })
    expect(deduped).toHaveLength(3)
    expect(deduped[1]?.body).toBe('updated')

    const deleted = applyChatDeletion(deduped, msgC.id)
    expect(deleted[1]?.isDeleted).toBe(true)
    expect(deleted[1]?.body).toBe('')
  })

  test('parses channels, message lists, and sent messages through shared Zod contracts', async () => {
    const ch = SEED_CHANNELS[0]
    const msg = SEED_MESSAGES[0]
    if (!ch || !msg) throw new Error('Missing seed chat fixtures')

    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input)
      if (url.endsWith('/chat/channels')) {
        return jsonResponse({ items: [ch] })
      }
      if (init?.method === 'POST' && url.includes('/messages')) {
        return jsonResponse({ message: { ...msg, seq: '105' } }, 201)
      }
      return jsonResponse({ items: [msg], hasMore: false })
    }

    const opts = { fetchImpl, publicApiUrl: 'http://api.test', runtime: 'browser' as const }
    const channels = await fetchChatChannels(opts)
    expect(channels).toHaveLength(1)
    expect(channels[0]?.slug).toBe('general')

    const list = await fetchChatMessages(ch.id, { limit: 25 }, opts)
    expect(list.items).toHaveLength(1)
    expect(list.hasMore).toBe(false)

    const sent = await sendChatMessageLive(ch.id, { body: 'Hello live!' }, opts)
    expect(sent.seq).toBe('105')
  })
})
