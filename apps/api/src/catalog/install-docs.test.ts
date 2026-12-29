import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { toInstallDocs } from './install-docs'

const webBaseUrl = 'https://web.test/'
const registry = join(import.meta.dir, '../../registry')

describe('toInstallDocs', () => {
  test('uses the README example with the installed import path', () => {
    const readme =
      "# X\n\n```tsx\nimport { Fold } from './fold'\nimport './fold.css'\n\nexport const A = () => <Fold />\n```\n"
    const docs = toInstallDocs({
      slug: 'paper-fold',
      files: [{ path: 'README.md', content: readme }],
      webBaseUrl,
    })
    expect(docs).toContain("import { Fold } from '@/components/luva/paper-fold/fold'")
    expect(docs).toContain("import '@/components/luva/paper-fold/fold.css'")
    expect(docs).toContain("'use client'")
    expect(docs).toContain('https://web.test/components?open=paper-fold')
  })

  test('falls back to the main export, and says nothing when there is none', () => {
    const file = { path: 'rotary-knob.tsx', content: 'export function RotaryDetentKnob({}) {}' }
    const docs = toInstallDocs({ slug: 'rotary-knob', files: [file], webBaseUrl })
    expect(docs).toContain(
      "import { RotaryDetentKnob } from '@/components/luva/rotary-knob/rotary-knob'\n\n<RotaryDetentKnob />",
    )
    expect(docs).not.toContain("'use client'")
    expect(toInstallDocs({ slug: 'other', files: [file], webBaseUrl })).toBeUndefined()
  })

  test('every packaged release gets docs whose imports exist', () => {
    const releases = readdirSync(registry, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
      .flatMap(({ name }) =>
        readdirSync(join(registry, name)).map((version) => ({ name, version })),
      )
    expect(releases.length).toBeGreaterThan(20)

    for (const { name, version } of releases) {
      const dir = join(registry, name, version)
      const files = readdirSync(dir)
        .filter((path) => /\.(md|tsx?|css)$/.test(path))
        .map((path) => ({ path, content: readFileSync(join(dir, path), 'utf8') }))
      const docs = toInstallDocs({ slug: name, files, webBaseUrl }) ?? ''
      const paths = [...docs.matchAll(/'@\/components\/luva\/([^']+)'/g)].map((m) => m[1] ?? '')
      expect(paths.length, `${name}@${version}`).toBeGreaterThan(0)
      for (const path of paths) {
        const file = join(dir, path.slice(name.length + 1))
        expect(existsSync(file) || existsSync(`${file}.tsx`), `${name}@${version}: ${path}`).toBe(
          true,
        )
      }
    }
  })
})
