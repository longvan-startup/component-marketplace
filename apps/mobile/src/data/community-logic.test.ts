import { describe, expect, test } from 'bun:test'

import {
  SEED_MOBILE_CHANNELS,
  SEED_MOBILE_MESSAGES,
  SEED_MOBILE_THREADS,
} from './community-fixtures'
import {
  appendChatMessage,
  appendThreadReply,
  clearChannelUnread,
  filterThreadsByCategory,
  prependThread,
  toggleThreadUpvote,
} from './community-logic'

const AUTHOR = { id: 'user-1', name: 'Test Dev' }

describe('mobile community reducers', () => {
  test('toggleThreadUpvote increments then decrements cleanly', () => {
    const target = SEED_MOBILE_THREADS[0]
    expect(target).toBeDefined()
    if (!target) return

    const upvoted = toggleThreadUpvote(SEED_MOBILE_THREADS, target.id)
    expect(upvoted[0]?.viewerUpvoted).toBe(true)
    expect(upvoted[0]?.upvoteCount).toBe(target.upvoteCount + 1)

    const reverted = toggleThreadUpvote(upvoted, target.id)
    expect(reverted[0]?.viewerUpvoted).toBe(false)
    expect(reverted[0]?.upvoteCount).toBe(target.upvoteCount)
  })

  test('appendThreadReply ignores short bodies and appends valid replies', () => {
    const target = SEED_MOBILE_THREADS[0]
    if (!target) return

    const ignored = appendThreadReply(SEED_MOBILE_THREADS, target.id, 'hi', AUTHOR)
    expect(ignored[0]?.replies.length).toBe(target.replies.length)

    const added = appendThreadReply(
      SEED_MOBILE_THREADS,
      target.id,
      'Great tip for Reanimated 4 spring physics.',
      AUTHOR,
    )
    expect(added[0]?.replies.length).toBe(target.replies.length + 1)
  })

  test('prependThread adds a new thread and marks ideas as planned', () => {
    const next = prependThread(SEED_MOBILE_THREADS, {
      title: 'Add haptic dial preset',
      body: 'Provide tuned haptic tick intervals for iOS and Android devices.',
      categorySlug: 'ideas',
      componentSlug: null,
      author: AUTHOR,
    })
    expect(next.length).toBe(SEED_MOBILE_THREADS.length + 1)
    expect(next[0]?.ideaStatus).toBe('planned')
  })

  test('chat helpers append messages and clear channel unread counts', () => {
    const nextMsgs = appendChatMessage(SEED_MOBILE_MESSAGES, 'chan-general', 'Hello team', AUTHOR)
    expect(nextMsgs.length).toBe(SEED_MOBILE_MESSAGES.length + 1)

    const cleared = clearChannelUnread(SEED_MOBILE_CHANNELS, 'chan-general')
    expect(cleared.find((c) => c.id === 'chan-general')?.unreadCount).toBe(0)
  })

  test('filterThreadsByCategory keeps pinned threads first', () => {
    const all = filterThreadsByCategory(SEED_MOBILE_THREADS, 'all')
    expect(all[0]?.isPinned).toBe(true)
    const helpOnly = filterThreadsByCategory(SEED_MOBILE_THREADS, 'help')
    expect(helpOnly.every((t) => t.categorySlug === 'help')).toBe(true)
  })
})
