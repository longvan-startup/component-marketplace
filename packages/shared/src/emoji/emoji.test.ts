import { describe, expect, test } from 'bun:test'
import { readEmojiGroups, searchEmoji } from './index'

const groups = readEmojiGroups('vi')
const find = (query: string) => searchEmoji(groups, query).map(({ char }) => char)

describe('emoji', () => {
  test('every emoji is there once, with a name in both languages', () => {
    for (const locale of ['vi', 'en'] as const) {
      const all = readEmojiGroups(locale).flatMap(({ emoji }) => emoji)
      expect(all.length).toBeGreaterThan(1000)
      expect(new Set(all.map(({ char }) => char)).size).toBe(all.length)
      expect(all.filter(({ char, name }) => !char || !name || name === char)).toEqual([])
    }
  })

  test('a search works with and without accents, and in English', () => {
    expect(find('trái tim')).toContain('❤️')
    expect(find('trai tim')).toEqual(find('trái tim'))
    expect(find('heart')).toContain('❤️')
    expect(find('pizza')).toContain('🍕')
    expect(find('   ')).toEqual([])
    expect(find('khongcogi')).toEqual([])
  })
})
