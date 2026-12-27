/**
 * Stops UI text from being written into components again. Any Vietnamese letter
 * outside comments in app/, components/, features/, apps/admin or packages/web-kit fails: put
 * the text in the messages with both languages instead. English text cannot be detected
 * this way, so the same rule applies to it by review.
 */
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const WEB = join(import.meta.dir, '..')
const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i

/* Not site copy. Do not add UI files here. */
const ALLOWED = new Set([
  // The name of the user that the mock auth data returns.
  '../../packages/web-kit/src/session/auth-source.ts',
  // The kit's own messages, in both languages, and the words the language switch shows.
  '../../packages/web-kit/src/i18n/messages.ts',
  '../../packages/web-kit/src/i18n/switch.ts',
])

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })
}

describe('UI text lives in i18n/messages', () => {
  test('no component, page or feature hard-codes Vietnamese text', () => {
    const offenders = [
      'app',
      'components',
      'features',
      '../admin/app',
      '../admin/components',
      '../admin/features',
      '../../packages/web-kit/src',
    ]
      .flatMap((dir) => sourceFiles(join(WEB, dir)))
      .map((path) => relative(WEB, path).replaceAll('\\', '/'))
      .filter((path) => !ALLOWED.has(path))
      .flatMap((path) =>
        readFileSync(join(WEB, path), 'utf8')
          // Blank the comments but keep line breaks, so line numbers stay right.
          .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ''))
          .replace(/(^|\s)\/\/.*$/gm, '$1')
          .split('\n')
          .flatMap((line, index) =>
            VIETNAMESE.test(line) ? [`${path}:${index + 1} ${line.trim()}`] : [],
          ),
      )
    expect(offenders).toEqual([])
  })
})
