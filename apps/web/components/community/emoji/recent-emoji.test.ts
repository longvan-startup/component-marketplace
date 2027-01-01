import { expect, test } from 'bun:test'
import { addRecentEmoji } from './recent-emoji'

test('the newest comes first, once, and the list stays short', () => {
  expect(addRecentEmoji(['😀', '🎉'], '🎉')).toEqual(['🎉', '😀'])
  const many = Array.from({ length: 30 }, (_, index) => String(index))
  const list = many.reduce<string[]>((recent, char) => addRecentEmoji(recent, char), [])
  expect(list).toHaveLength(18)
  expect(list[0]).toBe('29')
})
