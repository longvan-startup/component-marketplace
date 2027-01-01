/**
 * Writes packages/shared/src/emoji/emoji-data.ts from the `emojibase-data` package (MIT).
 * It is not a dependency: unpack it somewhere (`npm pack emojibase-data`), then run
 * `bun scripts/build-emoji-data.mjs <folder of the package>`.
 */
import { join } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Pass the folder of an unpacked emojibase-data')
const read = (locale) => Bun.file(join(source, locale, 'data.json')).json()

/* Flags are left out: Windows draws them as two letters. Newer emoji show as an empty
   box on phones and computers that are a few years old. */
const NEWEST = 14
const GROUPS = {
  0: 'faces',
  1: 'faces',
  3: 'nature',
  4: 'food',
  6: 'play',
  5: 'travel',
  7: 'things',
  8: 'signs',
}

const words = ({ label, tags = [] }) =>
  [
    ...new Set(
      [label, ...tags].map((word) =>
        word
          .toLowerCase()
          .replace(/[~,\n`\\$]/g, ' ')
          .trim(),
      ),
    ),
  ]
    .filter(Boolean)
    .slice(0, 6)
    .join(',')

const english = new Map((await read('en')).map((item) => [item.hexcode, item]))
const lines = {}
for (const item of (await read('vi')).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) {
  const group = GROUPS[item.group]
  const same = english.get(item.hexcode)
  if (!group || !same || item.version > NEWEST) continue
  lines[group] = [...(lines[group] ?? []), `${item.emoji}~${words(item)}~${words(same)}`]
}

const order = [...new Set(['faces', 'nature', 'food', 'play', 'travel', 'things', 'signs'])]
const body = order.map((group) => `  ${group}: '${lines[group].join('|').replaceAll("'", "\\'")}',`)
await Bun.write(
  join(import.meta.dir, '../packages/shared/src/emoji/emoji-data.ts'),
  `/** Made by scripts/build-emoji-data.mjs from emojibase-data (MIT). Do not edit by hand.
 *  One emoji is "emoji~words in Vietnamese~words in English", emoji are split by "|". */
export const EMOJI_DATA = {
${body.join('\n')}
} as const
`,
)
console.log(order.map((group) => `${group} ${lines[group].length}`).join(', '))
