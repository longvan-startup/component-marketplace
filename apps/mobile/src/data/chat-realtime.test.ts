import { describe, expect, test } from 'bun:test'

import {
  applyDeletedRealtimeMessage,
  buildResumeCommand,
  buildSubscribeCommand,
  latestChannelSeq,
  parseRealtimeEvent,
  resolveChatWsUrl,
  upsertRealtimeMessage,
} from './chat-realtime'

const CHANNEL_ID = '40000000-0000-4000-8000-000000000001'
const MSG_ID = '50000000-0000-4000-8000-000000000001'

describe('mobile chat realtime helpers', () => {
  test('resolveChatWsUrl maps http and https to ws and wss', () => {
    expect(resolveChatWsUrl('http://localhost:4000/')).toBe('ws://localhost:4000/ws/chat')
    expect(resolveChatWsUrl('https://api.luva.ui')).toBe('wss://api.luva.ui/ws/chat')
  })

  test('command builders serialize valid shared realtime commands', () => {
    expect(JSON.parse(buildSubscribeCommand(CHANNEL_ID))).toEqual({
      type: 'subscribe',
      channelId: CHANNEL_ID,
    })
    expect(JSON.parse(buildResumeCommand(CHANNEL_ID, '120'))).toEqual({
      type: 'resume',
      channelId: CHANNEL_ID,
      afterSeq: '120',
    })
  })

  test('parseRealtimeEvent parses valid events and ignores malformed payloads', () => {
    const parsed = parseRealtimeEvent(
      JSON.stringify({
        type: 'message.deleted',
        channelId: CHANNEL_ID,
        messageId: MSG_ID,
        seq: '10',
      }),
    )
    expect(parsed?.type).toBe('message.deleted')
    expect(parseRealtimeEvent('{"type":"unknown"}')).toBeNull()
    expect(parseRealtimeEvent('not-json')).toBeNull()
  })

  test('upsertRealtimeMessage sorts by BigInt seq and deduplicates by id', () => {
    const m1 = {
      id: 'm1',
      channelId: CHANNEL_ID,
      seq: '10',
      author: { id: 'a1', name: 'Van' },
      body: 'ten',
      createdAt: '2026-12-22T08:00:00Z',
    }
    const m2 = {
      id: 'm2',
      channelId: CHANNEL_ID,
      seq: '2',
      author: { id: 'a1', name: 'Van' },
      body: 'two',
      createdAt: '2026-12-22T07:00:00Z',
    }

    const ordered = upsertRealtimeMessage([m1], m2)
    expect(ordered.map((m) => m.seq)).toEqual(['2', '10'])
    expect(latestChannelSeq(ordered, CHANNEL_ID)).toBe('10')

    const tombstoned = applyDeletedRealtimeMessage(ordered, 'm1')
    expect(tombstoned.find((m) => m.id === 'm1')?.isDeleted).toBe(true)
  })
})
