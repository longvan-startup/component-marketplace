import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import { registryManifestSchema } from '@marketplace/registry'
import { probeCatalog } from './catalog-smoke'

const glassBubble = {
  slug: 'glass-bubble',
  accessTier: 'pro',
  requiresPaymentForUpdate: false,
  price: { amountMinor: 0, currency: 'VND' },
}

/** Latest Free versions: Stone Skip and Stacked Bars moved to 1.1.0 in migration 0013. */
const FREE_VERSIONS: Record<string, string> = {
  'image-accordion': '1.0.0',
  'stone-skip': '1.1.0',
  'stacked-bars': '1.1.0',
}

function freeRelease(slug: string, file: string, exportName: string) {
  return {
    item: {
      slug,
      version: FREE_VERSIONS[slug],
      files: [{ path: file, content: `export function ${exportName}() {}` }],
    },
  }
}

const seededCatalog = {
  items: [
    glassBubble,
    { slug: 'image-accordion' },
    { slug: 'stacked-bars' },
    { slug: 'stone-skip' },
    { slug: 'command-vault' },
    { slug: 'market-candle-chart' },
    { slug: 'metallic-card' },
    { slug: 'paper-fold' },
    { slug: 'split-flap' },
    { slug: 'vernier-ruler' },
    { slug: 'vinyl-sleeve' },
  ],
  page: 1,
  pageSize: 12,
  total: 11,
}

describe('catalog Docker smoke probe', () => {
  test('accepts the migrated catalog seed, Glass Bubble detail, and missing slugs', async () => {
    const server = Bun.serve({
      port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        if (path === '/components') return Response.json(seededCatalog)
        if (path === '/components/glass-bubble') return Response.json({ item: glassBubble })
        if (path === '/registry/image-accordion') {
          return Response.json(
            freeRelease('image-accordion', 'image-accordion.tsx', 'ImageAccordion'),
          )
        }
        if (path === '/registry/stone-skip') {
          return Response.json(freeRelease('stone-skip', 'stone-skip.tsx', 'StoneSkip'))
        }
        if (path === '/registry/stacked-bars') {
          return Response.json(freeRelease('stacked-bars', 'stacked-bars.tsx', 'StackedBars'))
        }
        if (path === '/registry/glass-bubble') {
          return Response.json(
            { code: 'UNAUTHENTICATED', message: 'Authentication is required', status: 401 },
            { status: 401 },
          )
        }
        return Response.json({ code: 'NOT_FOUND' }, { status: 404 })
      },
    })
    try {
      expect((await probeCatalog(server.url.origin)).map((result) => result.passed)).toEqual([
        true,
        true,
        true,
        true,
        true,
        true,
        true,
        true,
      ])
    } finally {
      server.stop(true)
    }
  })

  test('rejects a wrong list, malformed detail, wrong status, and malformed JSON', async () => {
    const server = Bun.serve({
      port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        if (path === '/components') return Response.json({ ...seededCatalog, total: 3 })
        if (path === '/components/glass-bubble') {
          return Response.json({
            item: { ...glassBubble, price: { amountMinor: 0, currency: 'USD' } },
          })
        }
        if (path === '/components/__smoke__') return Response.json({ code: 'NOT_FOUND' })
        return new Response('not json', { status: 404 })
      },
    })
    try {
      expect((await probeCatalog(server.url.origin)).map((result) => result.passed)).toEqual([
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
      ])
    } finally {
      server.stop(true)
    }
  })

  test('rejects a Free release that is missing its export and a Pro release that leaks source', async () => {
    const server = Bun.serve({
      port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        if (path === '/components') return Response.json(seededCatalog)
        if (path === '/components/glass-bubble') return Response.json({ item: glassBubble })
        if (path === '/components/__smoke__' || path === '/components/smoke-not-found') {
          return Response.json({ code: 'NOT_FOUND' }, { status: 404 })
        }
        if (path === '/registry/image-accordion') {
          return Response.json({
            item: {
              slug: 'image-accordion',
              version: '1.0.0',
              files: [{ path: 'image-accordion.tsx', content: 'export const unused = 1' }],
            },
          })
        }
        if (path === '/registry/glass-bubble') {
          return Response.json(
            { code: 'UNAUTHENTICATED', message: 'export function GlassBubble() {}' },
            { status: 401 },
          )
        }
        return Response.json(freeRelease('stone-skip', 'stone-skip.tsx', 'StoneSkip'))
      },
    })
    try {
      const passed = (await probeCatalog(server.url.origin)).map((result) => result.passed)
      expect(passed[4]).toBe(false)
      expect(passed[7]).toBe(false)
      expect(passed[5]).toBe(true)
    } finally {
      server.stop(true)
    }
  })

  test('rejects a 404 with the wrong error code', async () => {
    const server = Bun.serve({
      port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        if (path === '/components') return Response.json(seededCatalog)
        if (path === '/components/glass-bubble') return Response.json({ item: glassBubble })
        return Response.json({ code: 'OTHER_ERROR' }, { status: 404 })
      },
    })
    try {
      expect((await probeCatalog(server.url.origin)).map((result) => result.passed)).toEqual([
        true,
        true,
        false,
        false,
        false,
        false,
        false,
        false,
      ])
    } finally {
      server.stop(true)
    }
  })

  test('SEEDED_SLUGS stays in sync with packages/registry/registry.json', async () => {
    const manifest = registryManifestSchema.parse(
      JSON.parse(
        await readFile(new URL('../packages/registry/registry.json', import.meta.url), 'utf8'),
      ),
    )
    const smokeSource = await readFile(new URL('./catalog-smoke.ts', import.meta.url), 'utf8')
    for (const item of manifest) {
      if (!item.migration) continue
      expect(smokeSource).toContain(`'${item.slug}'`)
    }
  })
})
