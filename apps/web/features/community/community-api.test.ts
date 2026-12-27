import { describe, expect, test } from 'bun:test'
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
import { SEED_REPLIES, SEED_THREADS } from '../../mocks/community-forum'
import {
  buildForumThreadsPath,
  createForumReplyLive,
  createForumThreadLive,
  fetchForumThreadDetail,
  fetchForumThreads,
  setForumAcceptedReplyLive,
  toggleForumUpvoteLive,
} from './community-api'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('community Forum live HTTP adapter', () => {
  test('builds query paths omitting default category=all and blank params', () => {
    expect(buildForumThreadsPath({ category: 'all', q: '  ' })).toBe('/community/threads')
    expect(
      buildForumThreadsPath({
        category: 'ideas',
        componentSlug: 'vinyl-sleeve',
        q: 'Safari',
        sort: 'top',
        page: 2,
        pageSize: 20,
      }),
    ).toBe(
      '/community/threads?category=ideas&componentSlug=vinyl-sleeve&q=Safari&sort=top&page=2&pageSize=20',
    )
  })

  test('parses thread list and thread detail through @marketplace/shared Zod schemas', async () => {
    const seed = SEED_THREADS[1]
    if (!seed) throw new Error('Missing seed thread')
    const { body: _omit, ...summary } = seed
    const seenUrls: string[] = []
    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input)
      seenUrls.push(url)
      if (url.endsWith('/community/threads')) {
        return jsonResponse({ items: [summary], page: 1, pageSize: 12, total: 1 })
      }
      if (url.includes(`/community/threads/${seed.id}`)) {
        return jsonResponse({
          thread: seed,
          replies: SEED_REPLIES.filter((r) => r.threadId === seed.id),
        })
      }
      return jsonResponse({ error: { code: 'NOT_FOUND', message: 'missing' } }, 404)
    }

    const list = await fetchForumThreads({}, { fetchImpl, publicApiUrl: 'http://api.test' })
    expect(list.items).toHaveLength(1)
    expect(list.items[0]?.slug).toBe(seed.slug)

    const detail = await fetchForumThreadDetail(seed.id, {
      fetchImpl,
      publicApiUrl: 'http://api.test',
    })
    expect(detail?.thread.id).toBe(seed.id)
    expect(detail?.replies.length).toBeGreaterThan(0)

    const missing = await fetchForumThreadDetail('99999999-0000-4000-8000-000000000000', {
      fetchImpl,
      publicApiUrl: 'http://api.test',
    })
    expect(missing).toBeNull()
    expect(seenUrls[0]).toBe('http://api.test/community/threads')
  })

  test('sends authenticated POST/PATCH/DELETE mutations with cookies included', async () => {
    const seed = SEED_THREADS[1]
    const reply = SEED_REPLIES[2]
    if (!seed || !reply) throw new Error('Missing seed fixtures')
    const calls: { method: string; url: string; credentials?: RequestCredentials }[] = []

    const fetchImpl: typeof fetch = async (input, init) => {
      calls.push({
        method: init?.method ?? 'GET',
        url: String(input),
        credentials: init?.credentials,
      })
      if (init?.method === 'POST' && String(input).endsWith('/community/threads')) {
        return jsonResponse({ thread: seed }, 201)
      }
      if (init?.method === 'POST' && String(input).endsWith('/replies')) {
        return jsonResponse({ reply }, 201)
      }
      if (String(input).endsWith('/reactions')) {
        const upvoted = init?.method === 'POST'
        return jsonResponse({ threadId: seed.id, upvoteCount: upvoted ? 20 : 19, upvoted })
      }
      if (init?.method === 'PATCH') {
        return jsonResponse({ thread: { ...seed, acceptedReplyId: reply.id } })
      }
      return jsonResponse({ message: 'Unauthorized', code: 'UNAUTHENTICATED' }, 401)
    }

    const opts = { fetchImpl, publicApiUrl: 'http://api.test', runtime: 'browser' as const }
    const created = await createForumThreadLive(
      {
        title: seed.title,
        body: seed.body,
        categorySlug: 'help',
        tags: ['safari'],
      },
      opts,
    )
    expect(created.id).toBe(seed.id)

    const posted = await createForumReplyLive(seed.id, { body: reply.body }, opts)
    expect(posted.id).toBe(reply.id)

    const up = await toggleForumUpvoteLive(seed.id, false, opts)
    expect(up.upvoted).toBe(true)
    const down = await toggleForumUpvoteLive(seed.id, true, opts)
    expect(down.upvoted).toBe(false)

    const accepted = await setForumAcceptedReplyLive(seed.id, reply.id, opts)
    expect(accepted.acceptedReplyId).toBe(reply.id)
    expect(calls.every((c) => c.credentials === 'include')).toBe(true)
  })

  test('propagates 401 ApiClientError for unauthenticated write attempts', async () => {
    const fetchImpl: typeof fetch = async () =>
      jsonResponse({ code: 'UNAUTHENTICATED', message: 'Login required' }, 401)

    let caught: unknown
    try {
      await toggleForumUpvoteLive('20000000-0000-4000-8000-000000000002', false, {
        fetchImpl,
        publicApiUrl: 'http://api.test',
        runtime: 'browser',
      })
    } catch (err) {
      caught = err
    }
    expect(caught).toBeInstanceOf(ApiClientError)
    expect((caught as ApiClientError).status).toBe(401)
  })
})
