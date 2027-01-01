import { describe, expect, test } from 'bun:test'
import { AUTHORS } from '../../mocks/community-forum'
import {
  addReply,
  addThread,
  appendChatMessage,
  createInitialCommunityState,
  filterThreads,
  MAX_REPLY_DEPTH,
  messagesForChannel,
  setAcceptedReply,
} from './community-store'
import { reactToThread } from './reactions'

describe('community forum & chat store (RFC-01 invariants)', () => {
  test('filters by category, componentSlug, search query and keeps pinned threads first', () => {
    const state = createInitialCommunityState()
    const all = filterThreads(state.threads, { sort: 'top' })
    expect(all[0]?.isPinned).toBe(true)

    const ideas = filterThreads(state.threads, { category: 'ideas', sort: 'top' })
    expect(ideas.every((t) => t.categorySlug === 'ideas')).toBe(true)
    expect((ideas[0]?.upvoteCount ?? 0) >= (ideas[1]?.upvoteCount ?? 0)).toBe(true)

    const vinyl = filterThreads(state.threads, { componentSlug: 'vinyl-sleeve' })
    expect(vinyl.length).toBeGreaterThan(0)
    expect(vinyl.every((t) => t.componentSlug === 'vinyl-sleeve')).toBe(true)

    const search = filterThreads(state.threads, { q: 'Safari' })
    expect(search.some((t) => t.slug.includes('safari'))).toBe(true)
  })

  test('maps categorySlug -> threadType automatically and toggles upvotes idempotently', () => {
    const base = createInitialCommunityState()
    const { state: withThread, thread } = addThread(base, {
      title: 'Hỏi về cách gắn GSAP trong modal',
      body: 'Mình muốn chạy animation mở modal mà vẫn giữ focus trap.',
      categorySlug: 'help',
      componentSlug: 'command-vault',
      tags: ['gsap', 'a11y'],
      author: AUTHORS.minh,
    })
    expect(thread.threadType).toBe('question')
    expect(thread.upvoteCount).toBe(0)

    const loved = reactToThread(withThread, thread.id, 'love')
    expect(loved.reactions[thread.id]).toBe('love')
    expect(loved.threads.find((t) => t.id === thread.id)?.upvoteCount).toBe(1)
    const undone = reactToThread(loved, thread.id, null)
    expect(undone.reactions[thread.id]).toBeUndefined()
    expect(undone.threads.find((t) => t.id === thread.id)?.upvoteCount).toBe(0)
  })

  test('caps nested reply depth at 4 and allows accepted answers only on question threads', () => {
    let state = createInitialCommunityState()
    const qThread = state.threads.find((t) => t.threadType === 'question')
    const ideaThread = state.threads.find((t) => t.threadType === 'idea')
    if (!qThread || !ideaThread) throw new Error('Expected seed question and idea threads')

    let parentId: string | null = null
    let lastDepth = 0
    for (let i = 0; i < 6; i += 1) {
      const res = addReply(state, {
        threadId: qThread.id,
        parentReplyId: parentId,
        body: `Nested reply level ${i}`,
        author: AUTHORS.van,
      })
      state = res.state
      parentId = res.reply.id
      lastDepth = res.reply.depth
    }
    expect(lastDepth).toBe(MAX_REPLY_DEPTH)

    const accepted = setAcceptedReply(state, qThread.id, parentId)
    expect(accepted.threads.find((t) => t.id === qThread.id)?.acceptedReplyId).toBe(parentId)

    const ignored = setAcceptedReply(accepted, ideaThread.id, parentId)
    expect(ignored.threads.find((t) => t.id === ideaThread.id)?.acceptedReplyId).toBeUndefined()
  })

  test('orders chat messages strictly ascending by decimal seq string', () => {
    const base = createInitialCommunityState()
    const channelId = '40000000-0000-4000-8000-000000000001'
    const { state: next, message } = appendChatMessage(base, {
      channelId,
      body: 'Xin chào phòng chat!',
      author: AUTHORS.minh,
    })
    const list = messagesForChannel(next.messages, channelId)
    expect(list[list.length - 1]?.id).toBe(message.id)
    expect(Number(message.seq)).toBe(103)
  })
})
