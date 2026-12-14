import { describe, expect, test } from 'bun:test'
import type { ApiHttpError } from '../errors'
import { parseShadcnSlugMdParam, toComponentMarkdown, toLlmsTxt } from './llms-adapter'
import type { CatalogRow } from './mapper'

function makeRow(overrides: Partial<CatalogRow> = {}): CatalogRow {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'stone-skip',
    name: 'Stone Skip',
    description: 'Interactive ripple button',
    category: 'animation',
    tags: ['ripple', 'hover'],
    latestVersion: '1.0.0',
    isPublished: true,
    priceAmountMinor: null,
    priceCurrency: null,
    requiresPaymentForUpdate: false,
    accessTier: 'free',
    authorName: 'Luva',
    ...overrides,
  }
}

describe('parseShadcnSlugMdParam', () => {
  test('accepts valid <kebab-slug>.md and strips extension', () => {
    expect(parseShadcnSlugMdParam('image-accordion.md')).toBe('image-accordion')
    expect(parseShadcnSlugMdParam('stone-skip.md')).toBe('stone-skip')
  })

  test('rejects missing .md suffix or invalid slugs with 404 NOT_FOUND', () => {
    for (const invalid of ['image-accordion', 'Hero.md', '../secret.md', '.md', 123]) {
      try {
        parseShadcnSlugMdParam(invalid)
        expect.unreachable(`${String(invalid)} should throw 404`)
      } catch (error) {
        const httpError = error as ApiHttpError
        expect(httpError.status).toBe(404)
        expect(httpError.code).toBe('NOT_FOUND')
      }
    }
  })
})

describe('toLlmsTxt', () => {
  test('groups published components by category and formats AI-native links', () => {
    const rows = [
      makeRow(),
      makeRow({
        id: '22222222-2222-4222-8222-222222222222',
        slug: 'glass-bubble',
        name: 'Glass Bubble',
        description: 'Optical glass bubble',
        category: 'react-component',
        accessTier: 'pro',
        latestVersion: '1.1.0',
      }),
    ]

    const txt = toLlmsTxt(rows, 'https://api.luva.dev/')
    expect(txt).toContain('# Luva UI')
    expect(txt).toContain('https://api.luva.dev/r/registry.json')
    expect(txt).toContain('## Animation')
    expect(txt).toContain(
      '- [Stone Skip](https://api.luva.dev/r/stone-skip.md) (`stone-skip`, free, v1.0.0): Interactive ripple button',
    )
    expect(txt).toContain('## React Component')
    expect(txt).toContain(
      '- [Glass Bubble](https://api.luva.dev/r/glass-bubble.md) (`glass-bubble`, pro, v1.1.0): Optical glass bubble',
    )
    expect(txt).not.toContain('## Tool')
  })
})

describe('toComponentMarkdown', () => {
  test('includes source files for free components', () => {
    const md = toComponentMarkdown({
      row: makeRow(),
      baseUrl: 'https://api.luva.dev',
      files: [{ path: 'stone-skip.tsx', content: 'export function StoneSkip() { return null }' }],
    })

    expect(md).toContain('# Stone Skip')
    expect(md).toContain('npx shadcn@latest add https://api.luva.dev/r/stone-skip.json')
    expect(md).toContain('## Files')
    expect(md).toContain('```tsx')
    expect(md).toContain('export function StoneSkip()')
  })

  test('never leaks source files for pro components even if passed', () => {
    const md = toComponentMarkdown({
      row: makeRow({ slug: 'glass-bubble', name: 'Glass Bubble', accessTier: 'pro' }),
      baseUrl: 'https://api.luva.dev',
      files: [{ path: 'glass-bubble.tsx', content: 'SECRET_PRO_SOURCE' }],
    })

    expect(md).toContain('# Glass Bubble')
    expect(md).toContain('**Pro** component')
    expect(md).not.toContain('SECRET_PRO_SOURCE')
    expect(md).not.toContain('## Files')
  })
})
