/** The picker as lines of a list, so only the lines on screen are drawn. */
import type { Emoji, EmojiGroup, EmojiGroupId } from '@marketplace/shared/emoji'

export const PER_LINE = 8
export const LINE_HEIGHT = 46
export const HEAD_HEIGHT = 36

export type EmojiLine =
  { key: string; head: string; group?: EmojiGroupId } | { key: string; emoji: readonly Emoji[] }

export function emojiCells(emoji: readonly Emoji[], name: string): EmojiLine[] {
  return Array.from({ length: Math.ceil(emoji.length / PER_LINE) }, (_, line) => ({
    key: `${name}-${line}`,
    emoji: emoji.slice(line * PER_LINE, (line + 1) * PER_LINE),
  }))
}

export function emojiLines(
  groups: readonly EmojiGroup[],
  names: Record<EmojiGroupId, string>,
  recent: { name: string; emoji: readonly Emoji[] },
): EmojiLine[] {
  const used: EmojiLine[] =
    recent.emoji.length > 0
      ? [{ key: 'recent', head: recent.name }, ...emojiCells(recent.emoji, 'recent')]
      : []
  return [
    ...used,
    ...groups.flatMap(({ id, emoji }) => [
      { key: id, head: names[id], group: id },
      ...emojiCells(emoji, id),
    ]),
  ]
}

/** Where every line starts, for jumping to a group and for knowing which one is on top. */
export function lineOffsets(lines: readonly EmojiLine[]): number[] {
  let at = 0
  return lines.map((line) => {
    const start = at
    at += 'head' in line ? HEAD_HEIGHT : LINE_HEIGHT
    return start
  })
}
