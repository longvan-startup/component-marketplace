import { describe, expect, test } from 'bun:test'
import { topReactions, withOwnReaction, withReaction } from './reactions'

describe('reactions', () => {
  test('adding, changing and taking back keep the total and the kinds right', () => {
    const before = { upvoteCount: 3, reactionCounts: { like: 2, wow: 1 } }
    const added = withReaction(before, undefined, 'love')
    expect(added).toEqual({ upvoteCount: 4, reactionCounts: { like: 2, wow: 1, love: 1 } })
    const changed = withReaction(added, 'love', 'wow')
    expect(changed).toEqual({ upvoteCount: 4, reactionCounts: { like: 2, wow: 2, love: 0 } })
    expect(withReaction(changed, 'wow', null).upvoteCount).toBe(3)
  })

  test('a total without kinds counts as likes', () => {
    expect(topReactions({ upvoteCount: 5 })).toEqual(['like'])
    expect(topReactions({ upvoteCount: 0 })).toEqual([])
    expect(withReaction({ upvoteCount: 5 }, 'like', 'sad').reactionCounts).toEqual({
      like: 4,
      sad: 1,
    })
  })

  test('the most picked kinds come first', () => {
    const counts = { like: 2, love: 9, sad: 1, wow: 4, haha: 0 }
    expect(topReactions({ upvoteCount: 16, reactionCounts: counts })).toEqual([
      'love',
      'wow',
      'like',
    ])
  })

  test('one reaction per post', () => {
    const own = withOwnReaction({ a: 'like' }, 'a', 'wow')
    expect(own).toEqual({ a: 'wow' })
    expect(withOwnReaction(own, 'a', null)).toEqual({})
  })
})
