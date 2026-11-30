import { describe, expect, test } from 'bun:test'
import { probeCatalog } from './catalog-smoke'

const glassBubble = {
  slug: 'glass-bubble',
  accessTier: 'pro',
  requiresPaymentForUpdate: false,
  price: { amountMinor: 0, currency: 'VND' },
}

const seededCatalog = {
  items: [
    glassBubble,
    { slug: 'image-accordion' },
    { slug: 'stacked-bars' },
    { slug: 'stone-skip' },
  ],
  page: 1,
  pageSize: 12,
  total: 4,
}

describe('catalog Docker smoke probe', () => {
  test('accepts the migrated catalog seed, Glass Bubble detail, and missing slugs', async () => {
    const server = Bun.serve({
      port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        if (path === '/components') return Response.json(seededCatalog)
        if (path === '/components/glass-bubble') return Response.json({ item: glassBubble })
        return Response.json({ code: 'NOT_FOUND' }, { status: 404 })
      },
    })
    try {
      expect((await probeCatalog(server.url.origin)).map((result) => result.passed)).toEqual([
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
      ])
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
      ])
    } finally {
      server.stop(true)
    }
  })
})
