import { describe, expect, test } from 'bun:test'
import type { ApiHttpError } from '../errors'
import {
  mapShadcnFileType,
  parseShadcnSlugJsonParam,
  toShadcnRegistryIndex,
  toShadcnRegistryItem,
} from './shadcn-adapter'

describe('parseShadcnSlugJsonParam', () => {
  test('accepts valid <kebab-slug>.json and strips extension', () => {
    expect(parseShadcnSlugJsonParam('image-accordion.json')).toBe('image-accordion')
    expect(parseShadcnSlugJsonParam('stone-skip.json')).toBe('stone-skip')
  })

  test('rejects missing .json suffix or invalid slugs with 404 NOT_FOUND', () => {
    for (const invalid of ['image-accordion', 'Hero.json', '../secret.json', '.json', 123]) {
      try {
        parseShadcnSlugJsonParam(invalid)
        expect.unreachable(`${String(invalid)} should throw 404`)
      } catch (error) {
        const httpError = error as ApiHttpError
        expect(httpError.status).toBe(404)
        expect(httpError.code).toBe('NOT_FOUND')
      }
    }
  })
})

describe('mapShadcnFileType', () => {
  test('maps css, hook, lib, and component files to shadcn types', () => {
    expect(mapShadcnFileType('image-accordion.css')).toBe('registry:style')
    expect(mapShadcnFileType('use-glass-bubble-position.ts')).toBe('registry:hook')
    expect(mapShadcnFileType('stone-skip-physics.ts')).toBe('registry:lib')
    expect(mapShadcnFileType('stone-skip.tsx')).toBe('registry:component')
  })
})

describe('toShadcnRegistryItem & toShadcnRegistryIndex', () => {
  test('formats verified release files as shadcn registry-item.json', () => {
    const item = toShadcnRegistryItem({
      slug: 'image-accordion',
      name: 'Image Accordion',
      description: null,
      version: '1.0.0',
      files: [
        { path: 'image-accordion.css', content: '.acc {}' },
        { path: 'image-accordion.tsx', content: 'export function ImageAccordion() {}' },
      ],
    })

    expect(item.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json')
    expect(item.name).toBe('image-accordion')
    expect(item.title).toBe('Image Accordion')
    expect(item.description).toBe('Image Accordion')
    expect(item.files).toEqual([
      { path: 'image-accordion.css', content: '.acc {}', type: 'registry:style' },
      {
        path: 'image-accordion.tsx',
        content: 'export function ImageAccordion() {}',
        type: 'registry:component',
      },
    ])
  })

  test('filters non-code documentation files and supports dependencies and slug targets', () => {
    const item = toShadcnRegistryItem({
      slug: 'vernier-ruler',
      name: 'Tactile Vernier Ruler',
      description: 'Optical ruler',
      version: '1.0.0',
      dependencies: ['lucide-react'],
      registryDependencies: ['@luva/frame-loop'],
      useSlugTargets: true,
      files: [
        { path: 'LICENSE.txt', content: 'MIT' },
        { path: 'README.md', content: '# Docs' },
        { path: 'THIRD_PARTY.md', content: 'Refs' },
        { path: 'release.json', content: '{}' },
        { path: 'vernier-ruler.tsx', content: 'export function TactileVernierRuler() {}' },
      ],
    })

    expect(item.dependencies).toEqual(['lucide-react'])
    expect(item.registryDependencies).toEqual(['@luva/frame-loop'])
    expect(item.files).toEqual([
      {
        path: 'vernier-ruler.tsx',
        content: 'export function TactileVernierRuler() {}',
        type: 'registry:component',
        target: 'components/luva/vernier-ruler/vernier-ruler.tsx',
      },
    ])
  })

  test('places shared helpers where release files import them from', () => {
    const item = toShadcnRegistryItem({
      slug: 'rotary-knob',
      name: 'Rotary Knob',
      description: null,
      version: '1.0.0',
      useSlugTargets: true,
      sharedFiles: [{ path: 'frame-loop.ts', content: 'export {}' }],
      files: [{ path: 'rotary-knob.tsx', content: 'export {}' }],
    })
    expect(item.files.map((file) => [file.type, file.target])).toEqual([
      ['registry:component', 'components/luva/rotary-knob/rotary-knob.tsx'],
      ['registry:lib', 'lib/luva/frame-loop.ts'],
    ])
  })

  test('formats published catalog rows as shadcn registry.json index', () => {
    const index = toShadcnRegistryIndex([
      {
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
      },
    ])

    expect(index.$schema).toBe('https://ui.shadcn.com/schema/registry.json')
    expect(index.name).toBe('luva')
    expect(index.items).toEqual([
      {
        name: 'stone-skip',
        type: 'registry:component',
        title: 'Stone Skip',
        description: 'Interactive ripple button',
        categories: ['animation', 'ripple', 'hover'],
      },
    ])
  })
})
