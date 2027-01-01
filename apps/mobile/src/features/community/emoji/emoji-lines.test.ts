import { expect, test } from 'bun:test'
import { type EmojiGroupId, readEmojiGroups } from '@marketplace/shared/emoji'

import { emojiLines, HEAD_HEIGHT, LINE_HEIGHT, lineOffsets, PER_LINE } from './emoji-lines'

const groups = readEmojiGroups('en')
const names = Object.fromEntries(groups.map(({ id }) => [id, id])) as Record<EmojiGroupId, string>

test('every group has a head and full lines under it', () => {
  const lines = emojiLines(groups, names, { name: 'Recent', emoji: [] })
  expect(lines.filter((line) => 'head' in line)).toHaveLength(groups.length)
  const [first] = groups
  const offsets = lineOffsets(lines)
  const second = lines.findIndex((line) => 'head' in line && line.group === groups[1]?.id)
  const rows = Math.ceil((first?.emoji.length ?? 0) / PER_LINE)
  expect(offsets[second]).toBe(HEAD_HEIGHT + rows * LINE_HEIGHT)
})

test('the ones used last come first', () => {
  const used = groups[0]?.emoji.slice(0, 2) ?? []
  const [head, row] = emojiLines(groups, names, { name: 'Recent', emoji: used })
  expect(head).toEqual({ key: 'recent', head: 'Recent' })
  expect(row).toEqual({ key: 'recent-0', emoji: used })
})
