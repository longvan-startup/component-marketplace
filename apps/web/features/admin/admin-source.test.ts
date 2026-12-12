import { describe, expect, test } from 'bun:test'
import { createMockAdminSource, slugify } from './admin-mock'
import {
  AdminAccessError,
  type AdminItem,
  AdminRequestError,
  createHttpAdminSource,
} from './admin-source'
import { adminStats, filterItems } from './admin-stats'

function fakeFetch(responses: { status: number; body: unknown }[]) {
  const calls: { url: string; init?: RequestInit }[] = []
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init })
    const next = responses.shift() ?? { status: 500, body: {} }
    return new Response(JSON.stringify(next.body), {
      status: next.status,
      headers: { 'content-type': 'application/json' },
    })
  }) as unknown as typeof fetch
  return { calls, fetchImpl }
}

const deps = { publicApiUrl: 'https://api.test', runtime: 'browser' as const }
const row = (slug: string, isPublished = true): AdminItem => ({
  slug,
  name: slug,
  category: 'animation',
  accessTier: 'free',
  isPublished,
  latestVersion: '1.0.0',
})

describe('http admin source', () => {
  test('walks every page of the admin list with the session cookie', async () => {
    const { calls, fetchImpl } = fakeFetch([
      { status: 200, body: { items: [row('a'), row('b')], page: 1, pageSize: 48, total: 3 } },
      { status: 200, body: { items: [row('c', false)], page: 2, pageSize: 48, total: 3 } },
    ])
    const items = await createHttpAdminSource({ ...deps, fetchImpl }).listAll()
    expect(items.map((item) => item.slug)).toEqual(['a', 'b', 'c'])
    expect(calls[1]?.url).toBe('https://api.test/admin/components?page=2&pageSize=48')
    expect(calls[0]?.init?.credentials).toBe('include')
  })

  test('401, 403 and 503 become sign-in, denied and unavailable', async () => {
    for (const [status, block] of [
      [401, 'signin'],
      [403, 'denied'],
      [503, 'unavailable'],
    ] as const) {
      const { fetchImpl } = fakeFetch([{ status, body: {} }])
      const error = await createHttpAdminSource({ ...deps, fetchImpl })
        .listAll()
        .catch((e: unknown) => e)
      expect(error).toBeInstanceOf(AdminAccessError)
      expect((error as AdminAccessError).block).toBe(block)
    }
  })

  test('publishing posts to the publish route and returns the list row', async () => {
    const item = {
      id: '0d6c1f8e-5b0a-4f7e-9d3c-2a1b8c7d6e5f',
      slug: 'orbit-loader',
      name: 'Orbit Loader',
      summary: 's',
      description: 'd',
      category: 'animation',
      tags: [],
      latestVersion: '0.1.0',
      author: 'van',
      isPublished: true,
      accessTier: 'pro',
    }
    const { calls, fetchImpl } = fakeFetch([{ status: 200, body: { item } }])
    const result = await createHttpAdminSource({ ...deps, fetchImpl }).setPublished(
      'orbit-loader',
      true,
    )
    expect(calls[0]?.url).toBe('https://api.test/admin/components/orbit-loader/publish')
    expect(result).toEqual({
      slug: 'orbit-loader',
      name: 'Orbit Loader',
      category: 'animation',
      accessTier: 'pro',
      isPublished: true,
      latestVersion: '0.1.0',
    })
  })

  test('a slug conflict keeps its code', async () => {
    const { fetchImpl } = fakeFetch([
      { status: 409, body: { code: 'SLUG_CONFLICT', message: 'x' } },
    ])
    const error = await createHttpAdminSource({ ...deps, fetchImpl })
      .update('a', { name: 'B' })
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(AdminRequestError)
    expect((error as AdminRequestError).code).toBe('SLUG_CONFLICT')
  })
})

describe('mock admin source', () => {
  test('a new draft gets a slug from its name and shows in the list', async () => {
    const source = createMockAdminSource()
    const created = await source.create({
      name: 'Nút Đẹp Mới',
      description: 'A button.',
      category: 'react-component',
      tags: [],
      latestVersion: '0.0.0',
      price: null,
      requiresPaymentForUpdate: false,
      accessTier: 'free',
    })
    expect(created.slug).toBe('nut-dep-moi')
    expect(created.isPublished).toBe(false)
    expect((await source.listAll()).some((item) => item.slug === 'nut-dep-moi')).toBe(true)
    await expect(
      source.create({
        ...{ name: 'Nút đẹp mới', description: 'x', category: 'tool' },
        tags: [],
        latestVersion: '0.0.0',
        price: null,
        requiresPaymentForUpdate: false,
        accessTier: 'free',
      }),
    ).rejects.toBeInstanceOf(AdminRequestError)
  })

  test('slugify drops accents and symbols', () => {
    expect(slugify('  Đồng hồ — Lật số!  ')).toBe('dong-ho-lat-so')
  })
})

describe('admin stats', () => {
  test('counts by status, tier and category', () => {
    const items = [
      row('a'),
      row('b', false),
      { ...row('c'), accessTier: 'pro' as const, category: 'tool' as const },
    ]
    const stats = adminStats(items)
    expect(stats).toMatchObject({ total: 3, published: 2, drafts: 1, pro: 1, free: 2 })
    expect(stats.publishedShare).toBeCloseTo(2 / 3)
    expect(stats.byCategory).toEqual([
      { category: 'animation', count: 2, published: 1 },
      { category: 'react-component', count: 0, published: 0 },
      { category: 'tool', count: 1, published: 1 },
    ])
    expect(adminStats([]).publishedShare).toBe(0)
  })

  test('filters by status and by name or slug', () => {
    const items = [row('glass-orb'), row('orbit-loader', false)]
    expect(filterItems(items, 'draft', '').map((i) => i.slug)).toEqual(['orbit-loader'])
    expect(filterItems(items, 'all', 'ORB').length).toBe(2)
    expect(filterItems(items, 'published', 'loader').length).toBe(0)
  })
})
