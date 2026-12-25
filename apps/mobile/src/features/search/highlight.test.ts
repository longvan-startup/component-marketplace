import { expect, test } from 'bun:test'

import { splitMatch } from './highlight'

test('prefers the start of a word over an earlier letter inside one', () => {
  expect(splitMatch('Hold-to-Confirm Detent', 'd')).toEqual(['Hold-to-Confirm ', 'D', 'etent'])
})

test('falls back to any position, or null without a match', () => {
  expect(splitMatch('Glass Bubble', 'ubb')).toEqual(['Glass B', 'ubb', 'le'])
  expect(splitMatch('Glass Bubble', 'zz')).toBeNull()
  expect(splitMatch('Glass Bubble', '  ')).toBeNull()
})
