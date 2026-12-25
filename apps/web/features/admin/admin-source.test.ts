import { describe, expect, test } from 'bun:test'
import { isAdminUser, resolveSessionAdminGate } from './admin-access'
import { createMockAdminSource, slugify } from './admin-mock'
import {
  AdminAccessError,
  type AdminItem,
  AdminRequestError,
  createHttpAdminSource,
} from './admin-source'
import { adminStats, adminStatsFromApi, filterItems } from './admin-stats'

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
      isDeprecated: false,
      latestVersion: '0.1.0',
      installCount: 0,
    })
  })

  test('lists components with server-side search, filter, sort, and pagination (#482)', async () => {
    const { calls, fetchImpl } = fakeFetch([
      { status: 200, body: { items: [row('btn', false)], page: 2, pageSize: 24, total: 25 } },
    ])
    const res = await createHttpAdminSource({ ...deps, fetchImpl }).list({
      published: 'false',
      q: '  btn  ',
      category: 'react-component',
      accessTier: 'pro',
      sort: 'popular',
      page: 2,
      pageSize: 24,
    })
    expect(calls[0]?.url).toBe(
      'https://api.test/admin/components?published=false&q=btn&category=react-component&accessTier=pro&sort=popular&page=2&pageSize=24',
    )
    expect(res.total).toBe(25)
    expect(res.items[0]?.slug).toBe('btn')
  })

  test('fetches install rollup stats with the requested range (#459)', async () => {
    const body = {
      range: '30d',
      granularity: 'day',
      timezone: 'UTC',
      total: 12,
      bySource: { registry: 5, shadcn: 7 },
      series: [{ bucket: '2026-12-01T00:00:00.000Z', count: 12 }],
      byComponent: [{ slug: 'btn', name: 'Button', installs: 12 }],
    }
    const { calls, fetchImpl } = fakeFetch([{ status: 200, body }])
    const res = await createHttpAdminSource({ ...deps, fetchImpl }).installStats('30d')
    expect(calls[0]?.url).toBe('https://api.test/admin/stats/installs?range=30d')
    expect(res.total).toBe(12)
  })

  test('details returns deprecation state alongside description and tags (#485)', async () => {
    const item = {
      id: '0d6c1f8e-5b0a-4f7e-9d3c-2a1b8c7d6e5f',
      slug: 'old-btn',
      name: 'Old Button',
      summary: 's',
      description: 'Legacy button',
      category: 'react-component',
      tags: ['legacy'],
      latestVersion: '1.0.0',
      author: 'van',
      isPublished: true,
      accessTier: 'free',
      isDeprecated: true,
      deprecationMessage: 'Use Button v2',
    }
    const { fetchImpl } = fakeFetch([{ status: 200, body: { item } }])
    const details = await createHttpAdminSource({ ...deps, fetchImpl }).details('old-btn')
    expect(details).toEqual({
      description: 'Legacy button',
      tags: ['legacy'],
      isDeprecated: true,
      deprecationMessage: 'Use Button v2',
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

  test('maps /admin/stats into overview stats including user counts', () => {
    const stats = adminStatsFromApi(
      {
        components: {
          total: 10,
          published: 7,
          draft: 3,
          byCategory: { animation: 5, 'react-component': 3, tool: 2 },
          byTier: { free: 6, pro: 4 },
        },
        users: { total: 42, proMembers: 9 },
      },
      [row('a'), row('b', false)],
    )
    expect(stats.total).toBe(10)
    expect(stats.published).toBe(7)
    expect(stats.drafts).toBe(3)
    expect(stats.pro).toBe(4)
    expect(stats.users).toEqual({ total: 42, proMembers: 9 })
    expect(stats.byCategory[0]).toEqual({ category: 'animation', count: 5, published: 1 })
  })
})

describe('admin v2 endpoints & role gate', () => {
  test('details() calls GET /admin/components/:slug with credentials for drafts', async () => {
    const { calls, fetchImpl } = fakeFetch([
      {
        status: 200,
        body: {
          item: {
            id: '0d6c1f8e-5b0a-4f7e-9d3c-2a1b8c7d6e5f',
            slug: 'draft-widget',
            name: 'Draft Widget',
            summary: 'Draft summary',
            description: 'Draft full description',
            category: 'tool',
            tags: ['draft', 'beta'],
            latestVersion: '0.1.0',
            author: 'van',
            isPublished: false,
            accessTier: 'free',
          },
        },
      },
    ])
    const details = await createHttpAdminSource({ ...deps, fetchImpl }).details('draft-widget')
    expect(calls[0]?.url).toBe('https://api.test/admin/components/draft-widget')
    expect(calls[0]?.init?.credentials).toBe('include')
    expect(details?.description).toBe('Draft full description')
    expect(details?.tags).toEqual(['draft', 'beta'])
  })

  test('stats() and listUsers() query the admin v2 routes with filters', async () => {
    const { calls, fetchImpl } = fakeFetch([
      {
        status: 200,
        body: {
          components: {
            total: 4,
            published: 3,
            draft: 1,
            byCategory: { animation: 2, 'react-component': 1, tool: 1 },
            byTier: { free: 3, pro: 1 },
          },
          users: { total: 12, proMembers: 3 },
        },
      },
      {
        status: 200,
        body: {
          items: [
            {
              id: '10000000-0000-4000-8000-000000000001',
              email: 'van@luva-ui.dev',
              name: 'Dao Dung Van',
              role: 'admin',
              emailVerified: true,
              plan: 'pro',
              createdAt: '2026-08-01T08:00:00.000Z',
            },
          ],
          page: 2,
          pageSize: 10,
          total: 11,
        },
      },
    ])
    const source = createHttpAdminSource({ ...deps, fetchImpl })
    const stats = await source.stats()
    expect(calls[0]?.url).toBe('https://api.test/admin/stats')
    expect(stats.users).toEqual({ total: 12, proMembers: 3 })

    const users = await source.listUsers({
      q: 'van',
      role: 'admin',
      plan: 'pro',
      page: 2,
      pageSize: 10,
    })
    expect(calls[1]?.url).toBe(
      'https://api.test/admin/users?q=van&role=admin&plan=pro&page=2&pageSize=10',
    )
    expect(users.items[0]?.email).toBe('van@luva-ui.dev')
    expect(users.total).toBe(11)
  })

  test('mock source supports stats and paginated user search', async () => {
    const source = createMockAdminSource()
    const stats = await source.stats()
    expect(stats.users.total).toBeGreaterThan(10)
    expect(stats.users.proMembers).toBeGreaterThan(0)

    const admins = await source.listUsers({ role: 'admin', page: 1, pageSize: 5 })
    expect(admins.items.length).toBeGreaterThan(0)
    expect(admins.items.every((user) => user.role === 'admin')).toBe(true)

    const page2 = await source.listUsers({ page: 2, pageSize: 10 })
    expect(page2.items.length).toBeGreaterThan(0)
    expect(page2.page).toBe(2)
  })

  test('session role gate blocks non-admins immediately in live mode and opens in mock mode', () => {
    const baseUser = {
      id: 'u1',
      email: 'u@test.dev',
      name: 'User',
      emailVerified: true,
    }
    expect(resolveSessionAdminGate('mock', 'guest', null)).toBe('allow')
    expect(resolveSessionAdminGate('live', 'loading', null)).toBe('loading')
    expect(resolveSessionAdminGate('live', 'unavailable', null)).toBe('unavailable')
    expect(resolveSessionAdminGate('live', 'guest', null)).toBe('signin')
    expect(resolveSessionAdminGate('live', 'authenticated', { ...baseUser, role: 'user' })).toBe(
      'denied',
    )
    expect(resolveSessionAdminGate('live', 'authenticated', { ...baseUser, role: 'seller' })).toBe(
      'denied',
    )
    expect(resolveSessionAdminGate('live', 'authenticated', { ...baseUser, role: 'admin' })).toBe(
      'allow',
    )
    expect(isAdminUser(null)).toBe(false)
    expect(isAdminUser({ ...baseUser, role: 'user' })).toBe(false)
    expect(isAdminUser({ ...baseUser, role: 'admin' })).toBe(true)
  })
})
