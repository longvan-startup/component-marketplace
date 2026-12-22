import { describe, expect, test } from 'bun:test'
import { chatMessageListQuerySchema, chatSeqSchema, createChatMessageSchema } from './chat'
import {
  CATEGORY_TO_THREAD_TYPE,
  createReplySchema,
  createThreadSchema,
  publicAuthorSchema,
  threadListQuerySchema,
} from './community'
import { realtimeCommandSchema, realtimeEventSchema } from './realtime'

const SAMPLE_UUID = '11111111-1111-4111-8111-111111111111'
const SAMPLE_UUID_2 = '22222222-2222-4222-8222-222222222222'

describe('community contracts', () => {
  test('publicAuthorSchema strips internal fields like email and role and allows 100-char names', () => {
    const longName = 'A'.repeat(100)
    const parsed = publicAuthorSchema.parse({
      id: SAMPLE_UUID,
      name: longName,
      badge: 'core',
      email: 'ada@example.com',
      role: 'admin',
    })
    expect(parsed).toEqual({
      id: SAMPLE_UUID,
      name: longName,
      badge: 'core',
    })
    expect('email' in parsed).toBe(false)
    expect('role' in parsed).toBe(false)
  })

  test('createThreadSchema enforces categorySlug <-> threadType consistency', () => {
    const ok = createThreadSchema.parse({
      title: 'H'.repeat(160),
      body: 'Looking for guidance on reduced motion fallback.',
      categorySlug: 'help',
      threadType: CATEGORY_TO_THREAD_TYPE.help,
      tags: ['  A11Y  '],
    })
    expect(ok.tags).toEqual(['a11y'])

    expect(() =>
      createThreadSchema.parse({
        title: 'Mismatched type',
        body: 'This body is long enough to pass min length.',
        categorySlug: 'help',
        threadType: 'showcase',
      }),
    ).toThrow()
  })

  test('createReplySchema rejects depth injection by ignoring/omitting depth field', () => {
    const parsed = createReplySchema.parse({
      parentReplyId: SAMPLE_UUID,
      body: 'Great tip!',
      depth: 0,
    })
    expect('depth' in parsed).toBe(false)
  })

  test('threadListQuerySchema applies default sort and pagination', () => {
    const parsed = threadListQuerySchema.parse({})
    expect(parsed.sort).toBe('active')
    expect(parsed.page).toBe(1)
    expect(parsed.pageSize).toBe(12)
  })
})

describe('chat contracts', () => {
  test('chatSeqSchema accepts non-negative decimal BIGINT strings only', () => {
    expect(chatSeqSchema.parse('0')).toBe('0')
    expect(chatSeqSchema.parse('9007199254740993')).toBe('9007199254740993')
    expect(() => chatSeqSchema.parse('-1')).toThrow()
    expect(() => chatSeqSchema.parse('1.5')).toThrow()
    expect(() => chatSeqSchema.parse('abc')).toThrow()
  })

  test('chatMessageListQuerySchema disallows beforeSeq and afterSeq together', () => {
    expect(chatMessageListQuerySchema.parse({ afterSeq: '10' }).limit).toBe(50)
    expect(() => chatMessageListQuerySchema.parse({ beforeSeq: '20', afterSeq: '10' })).toThrow()
  })

  test('createChatMessageSchema trims body and supports clientMessageId and cross-links', () => {
    const parsed = createChatMessageSchema.parse({
      body: '  Check this thread  ',
      clientMessageId: '  cli-msg-001  ',
      linkedThreadId: SAMPLE_UUID,
      linkedComponentSlug: 'stone-skip',
    })
    expect(parsed.body).toBe('Check this thread')
    expect(parsed.clientMessageId).toBe('cli-msg-001')
    expect(parsed.linkedComponentSlug).toBe('stone-skip')
  })
})

describe('realtime contracts', () => {
  test('validates commands and discriminated events', () => {
    expect(
      realtimeCommandSchema.parse({
        type: 'resume',
        channelId: SAMPLE_UUID,
        afterSeq: '42',
      }),
    ).toEqual({
      type: 'resume',
      channelId: SAMPLE_UUID,
      afterSeq: '42',
    })

    const event = realtimeEventSchema.parse({
      type: 'message.deleted',
      channelId: SAMPLE_UUID,
      messageId: SAMPLE_UUID_2,
      seq: '43',
    })
    expect(event.type).toBe('message.deleted')

    expect(() =>
      realtimeEventSchema.parse({
        type: 'unknown.event',
        channelId: SAMPLE_UUID,
      }),
    ).toThrow()
  })
})
