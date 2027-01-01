import { afterEach, describe, expect, test } from 'bun:test'
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
import { SEED_MESSAGES } from '../../../mocks/community-chat'
import { SEED_REPLIES, SEED_THREADS } from '../../../mocks/community-forum'
import { hasMessageGap } from '../chat-api'
import { type ChatSocketStatus, createChatSocket } from '../chat-socket'
import { fetchForumThreadDetail, fetchOwnReactions } from '../community-api'
import { communityProblem } from './community-problem'

const realWebSocket = globalThis.WebSocket
afterEach(() => {
  globalThis.WebSocket = realWebSocket
})

describe('community problems', () => {
  test('names the reason instead of showing the raw request error', () => {
    const of = (status: number) => communityProblem(new ApiClientError('/x', status, 'raw'))
    expect([401, 403, 404, 409, 422, 429, 500, 0].map(of)).toEqual([
      'signin',
      'forbidden',
      'gone',
      'locked',
      'invalid',
      'slow',
      'failed',
      'failed',
    ])
    expect(communityProblem(new TypeError('x'))).toBe('failed')
  })
})

describe('live chat', () => {
  const base = SEED_MESSAGES[0]
  if (!base) throw new Error('Missing seed chat message')
  const at = (seq: string) => ({ ...base, id: `m-${seq}`, seq })

  test('sees a gap only when the newest page starts after what is loaded', () => {
    expect(hasMessageGap([at('1'), at('2')], [at('2'), at('3')])).toBe(false)
    expect(hasMessageGap([at('1'), at('2')], [at('9'), at('10')])).toBe(true)
    expect(hasMessageGap([], [at('9')])).toBe(false)
    expect(hasMessageGap([at('1')], [])).toBe(false)
  })

  test('stops asking a host that never accepted the socket', async () => {
    let opened = 0
    class RefusedSocket extends EventTarget {
      static OPEN = 1
      readyState = 3
      constructor() {
        super()
        opened += 1
        queueMicrotask(() => this.dispatchEvent(new Event('close')))
      }
      send() {}
      close() {}
    }
    globalThis.WebSocket = RefusedSocket as unknown as typeof WebSocket
    const seen: ChatSocketStatus[] = []
    const offline = new Promise<void>((resolve) => {
      createChatSocket({
        url: 'ws://refused.test',
        initialChannelId: 'c',
        getLastSeq: () => undefined,
        onEvent: () => {},
        onReconnect: () => {},
        onStatus: (status) => {
          seen.push(status)
          if (status === 'offline') resolve()
        },
      })
    })
    await offline
    expect(opened).toBe(3)
    expect(seen.at(-1)).toBe('offline')
  })
})

describe('thread detail', () => {
  const thread = SEED_THREADS[1]
  const reply = SEED_REPLIES[0]
  if (!thread || !reply) throw new Error('Missing seed thread')
  const replies = Array.from({ length: 53 }, (_, index) => ({
    ...reply,
    id: `20000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
    threadId: thread.id,
  }))

  function api(laterStatus = 200) {
    const urls: string[] = []
    const fetchImpl = (async (input: string) => {
      urls.push(String(input))
      if (!String(input).includes('/replies')) {
        return Response.json({ thread, replies: replies.slice(0, 50) })
      }
      const page = { items: replies.slice(50), page: 2, pageSize: 50, total: replies.length }
      return Response.json(page, { status: laterStatus })
    }) as unknown as typeof fetch
    return { urls, options: { fetchImpl, publicApiUrl: 'https://api.test' } }
  }

  test('loads the replies after the first page', async () => {
    const { urls, options } = api()
    expect((await fetchForumThreadDetail(thread.id, options))?.replies).toHaveLength(53)
    expect(urls).toHaveLength(2)
  })

  test('still opens when a later page fails', async () => {
    const { options } = api(500)
    expect((await fetchForumThreadDetail(thread.id, options))?.replies).toHaveLength(50)
  })

  test('reads liked threads with the session cookie', async () => {
    let credentials: RequestCredentials | undefined
    const fetchImpl = (async (_url: string, init?: RequestInit) => {
      credentials = init?.credentials
      return Response.json({ threadIds: [thread.id] })
    }) as unknown as typeof fetch
    const own = await fetchOwnReactions({ fetchImpl, publicApiUrl: 'https://api.test' })
    expect(own).toEqual({ [thread.id]: 'like' })
    expect(credentials).toBe('include')
  })
})
