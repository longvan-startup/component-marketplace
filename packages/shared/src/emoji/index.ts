/**
 * The emoji of the picker, in Vietnamese and English. It has its own entry
 * (`@marketplace/shared/emoji`) so that pages load it only once the picker opens.
 */
import { EMOJI_DATA } from './emoji-data'

export type EmojiGroupId = keyof typeof EMOJI_DATA
export interface Emoji {
  char: string
  /** What it shows, in the language of the page. */
  name: string
  /** Words of both languages without accents, for searching. */
  search: string
}
export interface EmojiGroup {
  id: EmojiGroupId
  emoji: readonly Emoji[]
}

/** "Mặt cười" and "mat cuoi" find the same thing. */
export function plainWords(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
}

export function readEmojiGroups(locale: 'vi' | 'en'): EmojiGroup[] {
  return (Object.keys(EMOJI_DATA) as EmojiGroupId[]).map((id) => ({
    id,
    emoji: EMOJI_DATA[id].split('|').map((entry) => {
      const [char = '', vi = '', en = ''] = entry.split('~')
      const [name = char] = (locale === 'vi' ? vi : en).split(',')
      return { char, name, search: ` ${plainWords(`${vi},${en}`).replaceAll(',', ' ')}` }
    }),
  }))
}

/** Every typed word must start a word of the emoji. Whole words come first: "tim đỏ" finds
 *  the red heart before the beating one. */
export function searchEmoji(groups: readonly EmojiGroup[], query: string, limit = 64): Emoji[] {
  const needles = plainWords(query).split(/\s+/).filter(Boolean)
  if (needles.length === 0) return []
  const whole = ({ search }: Emoji) =>
    needles.filter((needle) => `${search} `.includes(` ${needle} `)).length
  return groups
    .flatMap(({ emoji }) => emoji)
    .filter(({ search }) => needles.every((needle) => search.includes(` ${needle}`)))
    .sort((a, b) => whole(b) - whole(a))
    .slice(0, limit)
}
