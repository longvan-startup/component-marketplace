import { describe, expect, test } from 'bun:test'

import type { ApiClientError } from '../../http/api-client'
import { SEED_REPLIES, SEED_THREADS } from '../seeds/threads'
import {
  createReply,
  createThread,
  fetchThread,
  fetchThreads,
  parseTagInput,
  reactToThread,
  setAcceptedReply,
  threadsPath,
} from './forum-api'

const [, seed] = SEED_THREADS
const [, , answer] = SEED_REPLIES
if (!seed || !answer) throw new Error('seeds are missing')

interface Call {
  method: string
  url: string
  init: RequestInit
}

/** Replies by "METHOD path" and records every call. */
function api(routes: Record<string, [status: number, body: unknown]>) {
  const calls: Call[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const method = init.method ?? 'GET'
    calls.push({ method, url, init })
    const [status, body] = routes[`${method} ${new URL(url).pathname}`] ?? [404, { code: 'NONE' }]
    return new Response(JSON.stringify(body), { status })
  }) as unknown as typeof fetch
  return { calls, options: { baseUrl: 'https://api.test', fetchImpl } }
}

describe('forum api', () => {
  test('the list path leaves out empty filters', () => {
    expect(threadsPath({ category: 'all', q: '  ', page: 1 })).toBe('/community/threads')
    expect(threadsPath({ category: 'ideas', q: 'Safari', sort: 'top', page: 2, pageSize: 6 })).toBe(
      '/community/threads?category=ideas&q=Safari&sort=top&page=2&pageSize=6',
    )
  })

  test('reads a list and a thread, and a missing thread is null', async () => {
    const { body: _, ...summary } = seed
    const { options } = api({
      'GET /community/threads': [200, { items: [summary], page: 1, pageSize: 6, total: 1 }],
      [`GET /community/threads/${seed.id}`]: [200, { thread: seed, replies: [answer] }],
    })
    expect((await fetchThreads({}, options)).items[0]?.id).toBe(seed.id)
    expect((await fetchThread(seed.id, options))?.replies).toHaveLength(1)
    expect(await fetchThread('nope', options)).toBeNull()
  })

  test('writes use the right method and send the session cookie', async () => {
    const path = `/community/threads/${seed.id}`
    const reaction = { threadId: seed.id, upvoteCount: 20, upvoted: true }
    const { calls, options } = api({
      'POST /community/threads': [201, { thread: seed }],
      [`POST ${path}/replies`]: [201, { reply: answer }],
      [`POST ${path}/reactions`]: [200, reaction],
      [`DELETE ${path}/reactions`]: [200, { ...reaction, upvoted: false }],
      [`PATCH ${path}`]: [200, { thread: seed }],
    })
    const input = { title: seed.title, body: seed.body, categorySlug: 'help' as const, tags: [] }
    expect((await createThread(input, options)).id).toBe(seed.id)
    expect((await createReply(seed.id, { body: 'ok' }, options)).id).toBe(answer.id)
    expect((await reactToThread(seed.id, 'love', options)).upvoted).toBe(true)
    expect((await reactToThread(seed.id, null, options)).upvoted).toBe(false)
    await setAcceptedReply(seed.id, null, options)
    expect(calls.map((call) => call.method)).toEqual(['POST', 'POST', 'POST', 'DELETE', 'PATCH'])
    expect(calls.every((call) => call.init.credentials === 'include')).toBe(true)
  })

  test('a guest gets a 401 to act on', async () => {
    const { options } = api({
      [`POST /community/threads/${seed.id}/reactions`]: [401, { code: 'UNAUTHENTICATED' }],
    })
    const error = await reactToThread(seed.id, 'like', options).catch((caught: unknown) => caught)
    expect((error as ApiClientError).status).toBe(401)
  })

  test('tags are split on commas', () => {
    expect(parseTagInput(' gsap, , web-audio ')).toEqual(['gsap', 'web-audio'])
  })
})
