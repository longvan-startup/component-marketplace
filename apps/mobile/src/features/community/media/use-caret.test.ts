import { expect, test } from 'bun:test'

import { insertAt } from './use-caret'

test('an emoji goes in at the cursor, over a selection, or at the end', () => {
  expect(insertAt('ab', '🎉', { start: 1, end: 1 }, 20)).toEqual({ value: 'a🎉b', at: 3 })
  expect(insertAt('abc', '🎉', { start: 1, end: 2 }, 20)).toEqual({ value: 'a🎉c', at: 3 })
  expect(insertAt('ab', '🎉', null, 20)).toEqual({ value: 'ab🎉', at: 4 })
  expect(insertAt('', '🎉', { start: 9, end: 9 }, 20)).toEqual({ value: '🎉', at: 2 })
  expect(insertAt('ab', '🎉', null, 3)).toBeNull()
})
