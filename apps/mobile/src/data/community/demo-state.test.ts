import { describe, expect, test } from 'bun:test'

import {
  addDemoMessage,
  addDemoReply,
  addDemoThread,
  demoAuthor,
  initialDemoState,
  MAX_REPLY_DEPTH,
  reactInDemo,
  toggleDemoAccepted,
} from './demo-state'
import { filterThreads, type ThreadQuery } from './forum/thread-query'
import { SEED_CHANNELS } from './seeds/chat'

const author = demoAuthor('Me')
const state = initialDemoState()
const question = state.threads.find((thread) => thread.threadType === 'question')
const idea = state.threads.find((thread) => thread.threadType === 'idea')
if (!question || !idea) throw new Error('seeds are missing')
const ALL: ThreadQuery = { category: 'all', componentSlug: '', q: '', sort: 'active' }

describe('sample community', () => {
  test('a reaction counts once and can be taken back', () => {
    const loved = reactInDemo(state, question.id, 'love')
    expect(loved.reactions).toEqual({ [question.id]: 'love' })
    const count = (from: typeof state) =>
      from.threads.find((thread) => thread.id === question.id)?.upvoteCount
    expect(count(loved)).toBe(question.upvoteCount + 1)
    expect(count(reactInDemo(loved, question.id, 'wow'))).toBe(question.upvoteCount + 1)
    expect(count(reactInDemo(loved, question.id, null))).toBe(question.upvoteCount)
  })

  test('a new thread is first after the pinned one', () => {
    const { thread, state: next } = addDemoThread(state, {
      title: ' Dock ',
      body: 'A longer body for the thread',
      categorySlug: 'ideas',
      componentSlug: null,
      tags: ['Motion'],
      author,
    })
    expect(thread).toMatchObject({ title: 'Dock', tags: ['motion'], ideaStatus: 'planned' })
    expect(filterThreads(next.threads, { ...ALL, sort: 'newest' })[1]?.id).toBe(thread.id)
  })

  test('replies nest up to the limit', () => {
    let next = state
    for (let level = 0; level < MAX_REPLY_DEPTH + 2; level += 1) {
      const parentReplyId = level === 0 ? null : (next.replies.at(-1)?.id ?? null)
      next = addDemoReply(next, { threadId: idea.id, parentReplyId, body: 'ok', author })
    }
    expect(next.replies.at(-1)?.depth).toBe(MAX_REPLY_DEPTH)
  })

  test('only questions take an accepted answer', () => {
    const [reply] = state.replies.filter((item) => item.threadId === idea.id)
    const next = toggleDemoAccepted(state, idea.id, reply?.id ?? '')
    expect(next.threads.find(({ id }) => id === idea.id)?.acceptedReplyId).toBeUndefined()
    const cleared = toggleDemoAccepted(state, question.id, question.acceptedReplyId ?? '')
    expect(cleared.threads.find(({ id }) => id === question.id)?.acceptedReplyId).toBeNull()
  })

  test('a message continues the sequence of its room', () => {
    const channelId = SEED_CHANNELS[0]?.id ?? ''
    const next = addDemoMessage(state, { channelId, body: ' hi ', author })
    expect(next.messages.at(-1)).toMatchObject({ seq: '103', body: 'hi' })
  })

  test('filters combine group, topic and text', () => {
    const slugs = (query: Partial<ThreadQuery>) =>
      filterThreads(state.threads, { ...ALL, ...query }).map(({ componentSlug }) => componentSlug)
    expect(slugs({ q: 'safari' })).toEqual(['vinyl-sleeve'])
    expect(slugs({ componentSlug: 'rotary-knob', category: 'feedback' })).toEqual(['rotary-knob'])
    expect(slugs({ componentSlug: 'rotary-knob', category: 'help' })).toEqual([])
  })
})
