import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CatalogRow } from './mapper'
import { toComponentPrompt } from './prompt-adapter'

const webBaseUrl = 'https://web.test/'
const registry = join(import.meta.dir, '../../registry')

function row(slug: string, accessTier: 'free' | 'pro'): CatalogRow {
  return {
    id: 'id',
    slug,
    name: 'Fold',
    description: 'A folding sheet.',
    category: 'animation',
    tags: [],
    latestVersion: '1.0.0',
    isPublished: true,
    priceAmountMinor: null,
    priceCurrency: null,
    requiresPaymentForUpdate: false,
    accessTier,
    authorName: null,
  }
}

const source = `export interface FoldProps {
  labels?: { open: string }
  speed?: number
}

export function Fold(_: FoldProps) {
  return 'SECRET_SOURCE'
}
`
const files = [{ path: 'fold.tsx', content: source }]

describe('toComponentPrompt', () => {
  test('a Free prompt has the install command, the installed import and the props', () => {
    const prompt = toComponentPrompt({ row: row('fold', 'free'), files, webBaseUrl })
    expect(prompt).toContain('npx shadcn@latest init')
    expect(prompt).toContain('npx luva-ui add fold\n')
    expect(prompt).toContain("import { Fold } from '@/components/luva/fold/fold'")
    expect(prompt).toContain('labels?: { open: string }\n  speed?: number\n}')
    expect(prompt).toContain('https://web.test/components?open=fold')
    expect(prompt).not.toContain('SECRET_SOURCE')
  })

  test('a Pro prompt carries no source, even when files are passed in', () => {
    const prompt = toComponentPrompt({ row: row('fold', 'pro'), files, webBaseUrl })
    expect(prompt).toContain('npx luva-ui add @luva/fold\n')
    expect(prompt).toContain('LUVA_TOKEN')
    expect(prompt).toContain('https://web.test/account/security')
    for (const part of ['SECRET_SOURCE', 'FoldProps', 'speed', 'import {']) {
      expect(prompt).not.toContain(part)
    }
  })

  test('every packaged release gets an example, and its props block is closed', () => {
    for (const entry of readdirSync(registry, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('_')) continue
      for (const version of readdirSync(join(registry, entry.name))) {
        const dir = join(registry, entry.name, version)
        const release = readdirSync(dir)
          .filter((path) => /\.(md|tsx?)$/.test(path))
          .map((path) => ({ path, content: readFileSync(join(dir, path), 'utf8') }))
        const prompt = toComponentPrompt({
          row: row(entry.name, 'free'),
          files: release,
          webBaseUrl,
        })
        expect(prompt, `${entry.name}@${version}`).toContain(`@/components/luva/${entry.name}/`)
        const props = prompt.split('## Props\n\n```ts\n')[1]?.split('\n```')[0]
        if (props) expect(props.trimEnd().endsWith('}'), `${entry.name}@${version}`).toBe(true)
      }
    }
  })
})
