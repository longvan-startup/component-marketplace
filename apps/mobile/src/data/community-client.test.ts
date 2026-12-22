import { describe, expect, test } from 'bun:test'

import {
  fetchChatChannels,
  fetchChatMessages,
  fetchForumThreadDetail,
  fetchForumThreads,
  postChatMessage,
} from './community-client'

const THREAD_ID = '20000000-0000-4000-8000-000000000001'
const CHANNEL_ID = '40000000-0000-4000-8000-000000000001'
const AUTHOR = { id: '10000000-0000-4000-8000-000000000001', name: 'Dao Dung Van', badge: 'core' }

const THREAD_SUMMARY = {
  id: THREAD_ID,
  slug: 'welcome-thread',
  title: 'Welcome to Luva UI',
  excerpt: 'Short excerpt',
  categorySlug: 'announcements',
  threadType: 'announcement',
  author: AUTHOR,
  componentSlug: null,
  tags: ['roadmap'],
  ideaStatus: null,
  isLocked: false,
  isPinned: true,
  replyCount: 1,
  upvoteCount: 12,
  lastActivityAt: '2026-12-22T09:00:00Z',
  createdAt: '2026-12-22T08:00:00Z',
  updatedAt: '2026-12-22T08:00:00Z',
}

describe('mobile community HTTP client (shared contracts)', () => {
  test('fetchForumThreads parses threadListResponseSchema', async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ items: [THREAD_SUMMARY], page: 1, pageSize: 24, total: 1 }), {
        status: 200,
      })) as unknown as typeof fetch

    const threads = await fetchForumThreads('http://localhost:4000', fakeFetch)
    expect(threads).toHaveLength(1)
    expect(threads[0]?.id).toBe(THREAD_ID)
    expect(threads[0]?.isPinned).toBe(true)
  })

  test('fetchForumThreadDetail parses detail + replies and marks accepted reply', async () => {
    const replyId = '30000000-0000-4000-8000-000000000001'
    const fakeFetch = (async () =>
      new Response(
        JSON.stringify({
          thread: { ...THREAD_SUMMARY, body: 'Full body text', acceptedReplyId: replyId },
          replies: [
            {
              id: replyId,
              threadId: THREAD_ID,
              parentReplyId: null,
              author: AUTHOR,
              body: 'Accepted answer',
              depth: 0,
              createdAt: '2026-12-22T08:30:00Z',
              updatedAt: '2026-12-22T08:30:00Z',
              isDeleted: false,
            },
          ],
        }),
        { status: 200 },
      )) as unknown as typeof fetch

    const detail = await fetchForumThreadDetail('http://localhost:4000', THREAD_ID, fakeFetch)
    expect(detail.body).toBe('Full body text')
    expect(detail.replies[0]?.isAccepted).toBe(true)
  })

  test('fetchChatChannels, fetchChatMessages, and postChatMessage parse shared schemas', async () => {
    const msg = {
      id: '50000000-0000-4000-8000-000000000001',
      channelId: CHANNEL_ID,
      seq: '42',
      author: AUTHOR,
      body: 'Hello from API',
      createdAt: '2026-12-22T09:10:00Z',
      isDeleted: false,
    }

    const chFetch = (async () =>
      new Response(
        JSON.stringify({
          items: [
            {
              id: CHANNEL_ID,
              slug: 'general',
              displayName: '#general',
              description: 'General room',
              sortOrder: 1,
              isActive: true,
              onlineCount: 4,
              unreadCount: 2,
            },
          ],
        }),
        { status: 200 },
      )) as unknown as typeof fetch

    const channels = await fetchChatChannels('http://localhost:4000', 'tok_1', chFetch)
    expect(channels[0]?.onlineCount).toBe(4)

    const msgFetch = (async () =>
      new Response(JSON.stringify({ items: [msg], hasMore: false }), {
        status: 200,
      })) as unknown as typeof fetch
    const msgs = await fetchChatMessages('http://localhost:4000', CHANNEL_ID, msgFetch)
    expect(msgs[0]?.seq).toBe('42')

    const postFetch = (async () =>
      new Response(JSON.stringify(msg), { status: 201 })) as unknown as typeof fetch
    const posted = await postChatMessage(
      'http://localhost:4000',
      CHANNEL_ID,
      'Hello from API',
      'tok_1',
      postFetch,
    )
    expect(posted.id).toBe(msg.id)
  })
})
