/**
 * Integration tests cho admin catalog CRUD (#111) — Postgres THẬT.
 * Pattern tái dùng y hệt `catalog/integration.test.ts` / `auth/password-
 * reset.test.ts`: migration thật + HTTP thật qua `app.listen(0)`,
 * `describe.skip` khi không có `TEST_DATABASE_URL`.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import {
  adminComponentDetailResponseSchema,
  adminComponentsListResponseSchema,
  adminInstallStatsResponseSchema,
  adminStatsResponseSchema,
  adminUsersListResponseSchema,
  apiErrorSchema,
  componentSchema,
  detailResponseSchema,
  listResponseSchema,
} from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const AUTH_TEST_SECRET = 'auth-integration-test-secret-long-enough-32'
const AUTH_TEST_EMAILS: string[] = []
const CREATED_SLUGS: string[] = []

type ItemEnvelope = { item: Record<string, unknown> }

describeIntegration('admin catalog CRUD (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return // safety for non-bun runners

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}
  let adminCookie: string
  let userCookie: string

  beforeAll(async () => {
    const dbDir = new URL('../../../../packages/db', import.meta.url).pathname
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: dbDir,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)

    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })

    const { app } = createServer({
      env: makeTestEnv({
        PORT: 0,
        DATABASE_URL: TEST_DB_URL,
        CORS_ORIGINS: undefined,
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    baseUrl = `http://127.0.0.1:${port}`
    closeServer = () => shutdown({ server, db: dbHandle })

    const admin = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await dbHandle.db
      .update(schema.users)
      .set({ role: 'admin' })
      .where(eq(schema.users.email, admin.email))
    adminCookie = admin.cookie

    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    userCookie = user.cookie
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    await dbHandle.db
      .delete(schema.components)
      .where(inArray(schema.components.slug, CREATED_SLUGS))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, AUTH_TEST_EMAILS))
    await closeServer()
  })

  /** Helpers: fetch + envelope parse + slug cleanup tracking. */
  const post = async (path: string, cookie: string | undefined, body?: unknown) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    return { status: res.status, body: await res.json() }
  }

  const patch = async (path: string, cookie: string | undefined, body: unknown) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    })
    return { status: res.status, body: await res.json() }
  }

  const get = async (path: string, cookie?: string) => {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: cookie ? { cookie } : undefined,
    })
    return { status: res.status, body: await res.json() }
  }

  const createDraft = async (overrides: Record<string, unknown> = {}) => {
    const { status, body } = await post('/admin/components', adminCookie, {
      name: `Admin Test ${crypto.randomUUID()}`,
      description: 'A component created by an admin integration test.',
      category: 'tool',
      tags: [],
      ...overrides,
    })
    expect(status).toBe(201)
    const parsed = (body as ItemEnvelope).item
    CREATED_SLUGS.push(parsed.slug as string)
    return parsed
  }

  /** `updatedAt` isn't in the public row shape (#111 §rowShape) — read it
   * straight from the DB to verify the write path refreshes it. */
  const getUpdatedAt = async (slug: string): Promise<Date> => {
    const rows = await dbHandle.db
      .select({ updatedAt: schema.components.updatedAt })
      .from(schema.components)
      .where(eq(schema.components.slug, slug))
      .limit(1)
    const row = rows[0]
    if (!row) throw new Error(`Component ${slug} not found while reading updatedAt`)
    return row.updatedAt
  }

  test('POST /admin/components — role matrix (guest 401, user 403, admin 201)', async () => {
    const guest = await post('/admin/components', undefined, {
      name: 'x',
      description: 'x',
      category: 'tool',
    })
    expect(guest.status).toBe(401)
    expect(apiErrorSchema.parse(guest.body).code).toBe('UNAUTHENTICATED')

    const asUser = await post('/admin/components', userCookie, {
      name: 'x',
      description: 'x',
      category: 'tool',
    })
    expect(asUser.status).toBe(403)
    expect(apiErrorSchema.parse(asUser.body).code).toBe('FORBIDDEN')

    const draft = await createDraft({ name: 'Role Matrix Component' })
    expect(componentSchema.parse(draft).isPublished).toBe(false)
  })

  test('GET /admin/components — role guard, drafts, filter, pagination and public isolation', async () => {
    const guest = await get('/admin/components')
    expect(guest.status).toBe(401)
    expect(apiErrorSchema.parse(guest.body).code).toBe('UNAUTHENTICATED')

    const asUser = await get('/admin/components', userCookie)
    expect(asUser.status).toBe(403)
    expect(apiErrorSchema.parse(asUser.body).code).toBe('FORBIDDEN')

    const draft = await createDraft({ name: 'Admin List Draft' })
    const published = await createDraft({ name: 'Admin List Published' })
    const publishedSlug = published.slug as string
    expect((await post(`/admin/components/${publishedSlug}/publish`, adminCookie)).status).toBe(200)

    const all = await get('/admin/components?pageSize=48', adminCookie)
    expect(all.status).toBe(200)
    const allResponse = adminComponentsListResponseSchema.parse(all.body)
    expect(allResponse.page).toBe(1)
    expect(allResponse.pageSize).toBe(48)
    expect(allResponse.total).toBeGreaterThanOrEqual(allResponse.items.length)
    expect(allResponse.items.some((item) => item.slug === draft.slug && !item.isPublished)).toBe(
      true,
    )
    expect(allResponse.items.some((item) => item.slug === publishedSlug && item.isPublished)).toBe(
      true,
    )

    const drafts = await get('/admin/components?published=false&pageSize=48', adminCookie)
    const draftItems = adminComponentsListResponseSchema.parse(drafts.body).items
    expect(draftItems.every((item) => !item.isPublished)).toBe(true)
    expect(draftItems.some((item) => item.slug === draft.slug)).toBe(true)

    const firstDraftPage = adminComponentsListResponseSchema.parse(
      (await get('/admin/components?published=false&page=1&pageSize=1', adminCookie)).body,
    )
    const secondDraftPage = adminComponentsListResponseSchema.parse(
      (await get('/admin/components?published=false&page=2&pageSize=1', adminCookie)).body,
    )
    expect(firstDraftPage.total).toBeGreaterThan(1)
    expect(secondDraftPage.total).toBe(firstDraftPage.total)
    expect(firstDraftPage.items).toHaveLength(1)
    expect(secondDraftPage.items).toHaveLength(1)
    expect(firstDraftPage.items[0]?.slug).not.toBe(secondDraftPage.items[0]?.slug)

    const publishedOnly = await get('/admin/components?published=true&pageSize=48', adminCookie)
    const publishedItems = adminComponentsListResponseSchema.parse(publishedOnly.body).items
    expect(publishedItems.every((item) => item.isPublished)).toBe(true)
    expect(publishedItems.some((item) => item.slug === publishedSlug)).toBe(true)

    const invalidFilter = await get('/admin/components?published=maybe', adminCookie)
    expect(invalidFilter.status).toBe(422)
    expect(apiErrorSchema.parse(invalidFilter.body).code).toBe('VALIDATION_QUERY')

    const publicList = await get(`/components?q=${draft.slug}`)
    expect(
      listResponseSchema.parse(publicList.body).items.some((item) => item.slug === draft.slug),
    ).toBe(false)
    expect((await get(`/components/${draft.slug}`)).status).toBe(404)
  })

  test('Create ignores client-sent isPublished/role — always a draft', async () => {
    const draft = await createDraft({ name: 'Sneaky Draft', isPublished: true, role: 'admin' })
    expect(draft.isPublished).toBe(false)

    const publicList = await get('/components')
    expect(
      (publicList.body as { items: { slug: string }[] }).items.some((i) => i.slug === draft.slug),
    ).toBe(false)
    const publicDetail = await get(`/components/${draft.slug}`)
    expect(publicDetail.status).toBe(404)
  })

  test('Publish/unpublish toggles public visibility and is idempotent', async () => {
    const draft = await createDraft({ name: 'Publish Toggle Component' })
    const slug = draft.slug as string
    const createdAt = await getUpdatedAt(slug)

    const published = await post(`/admin/components/${slug}/publish`, adminCookie)
    expect(published.status).toBe(200)
    expect(componentSchema.parse((published.body as ItemEnvelope).item).isPublished).toBe(true)
    const publishedAt = await getUpdatedAt(slug)
    expect(publishedAt.getTime()).toBeGreaterThan(createdAt.getTime()) // #111: refresh on publish

    const publishedAgain = await post(`/admin/components/${slug}/publish`, adminCookie)
    expect(publishedAgain.status).toBe(200) // repeat publish = no-op, not an error
    expect((await getUpdatedAt(slug)).getTime()).toBe(publishedAt.getTime()) // no-op: no bump

    const visible = await get(`/components/${slug}`)
    expect(visible.status).toBe(200)
    expect(detailResponseSchema.parse(visible.body).item.slug).toBe(slug)

    const unpublished = await post(`/admin/components/${slug}/unpublish`, adminCookie)
    expect(unpublished.status).toBe(200)
    expect(componentSchema.parse((unpublished.body as ItemEnvelope).item).isPublished).toBe(false)
    expect((await getUpdatedAt(slug)).getTime()).toBeGreaterThan(publishedAt.getTime()) // #111: refresh on unpublish

    const hidden = await get(`/components/${slug}`)
    expect(hidden.status).toBe(404)
  })

  test('Publish/update/unpublish on an unknown slug — 404 NOT_FOUND', async () => {
    for (const { method, path } of [
      { method: 'POST', path: '/admin/components/does-not-exist/publish' },
      { method: 'POST', path: '/admin/components/does-not-exist/unpublish' },
      { method: 'PATCH', path: '/admin/components/does-not-exist' },
    ]) {
      const result =
        method === 'PATCH'
          ? await patch(path, adminCookie, { name: 'x' })
          : await post(path, adminCookie)
      expect(result.status).toBe(404)
      expect(apiErrorSchema.parse(result.body).code).toBe('NOT_FOUND')
    }
  })

  test('PATCH updates metadata and leaves isPublished untouched', async () => {
    const draft = await createDraft({ name: 'Metadata Before' })
    const slug = draft.slug as string
    await post(`/admin/components/${slug}/publish`, adminCookie)
    const beforePatch = await getUpdatedAt(slug)

    const updated = await patch(`/admin/components/${slug}`, adminCookie, {
      name: 'Metadata After',
      description: 'Updated description.',
    })
    expect(updated.status).toBe(200)
    const item = componentSchema.parse((updated.body as ItemEnvelope).item)
    expect(item.name).toBe('Metadata After')
    expect(item.description).toBe('Updated description.')
    expect(item.isPublished).toBe(true) // PATCH never touches publish state
    expect((await getUpdatedAt(slug)).getTime()).toBeGreaterThan(beforePatch.getTime()) // #111: refresh on PATCH
  })

  test('PATCH omitting tags leaves existing tags untouched (not wiped to [])', async () => {
    const draft = await createDraft({ name: 'Tags Preserved Component', tags: ['ui', 'hero'] })
    const slug = draft.slug as string

    const updated = await patch(`/admin/components/${slug}`, adminCookie, {
      name: 'Tags Preserved After',
    })
    expect(updated.status).toBe(200)
    const item = componentSchema.parse((updated.body as ItemEnvelope).item)
    expect(item.name).toBe('Tags Preserved After')
    expect(item.tags).toEqual(['ui', 'hero'])
  })

  test('Tags are normalized (trim, lowercase, dedupe) and bounded', async () => {
    const draft = await createDraft({
      name: 'Tag Normalization Component',
      tags: [' UI ', 'ui', 'Hero'],
    })
    expect(draft.tags).toEqual(['ui', 'hero'])

    const emptyTag = await post('/admin/components', adminCookie, {
      name: 'Empty Tag Component',
      description: 'x',
      category: 'tool',
      tags: [''],
    })
    expect(emptyTag.status).toBe(422)

    const tooManyTags = await post('/admin/components', adminCookie, {
      name: 'Too Many Tags Component',
      description: 'x',
      category: 'tool',
      tags: Array.from({ length: 13 }, (_, i) => `tag-${i}`),
    })
    expect(tooManyTags.status).toBe(422)
  })

  test('Price/requiresPaymentForUpdate combo — only free or paid is valid', async () => {
    const paid = await createDraft({
      name: 'Paid Component',
      price: { amountMinor: 1000, currency: 'USD' },
      requiresPaymentForUpdate: true,
    })
    expect(paid.price).toEqual({ amountMinor: 1000, currency: 'USD' })

    const priceWithoutFlag = await post('/admin/components', adminCookie, {
      name: 'Bad Combo A',
      description: 'x',
      category: 'tool',
      price: { amountMinor: 1000, currency: 'USD' },
      requiresPaymentForUpdate: false,
    })
    expect(priceWithoutFlag.status).toBe(422)

    const flagWithoutPrice = await post('/admin/components', adminCookie, {
      name: 'Bad Combo B',
      description: 'x',
      category: 'tool',
      requiresPaymentForUpdate: true,
    })
    expect(flagWithoutPrice.status).toBe(422)

    // PATCH: updating just the flag against an existing free draft must fail
    // the merged-combo check (price stays null, flag would become true).
    const free = await createDraft({ name: 'Free Component For Patch' })
    const badPatch = await patch(`/admin/components/${free.slug}`, adminCookie, {
      requiresPaymentForUpdate: true,
    })
    expect(badPatch.status).toBe(422)

    // Updating only the price on that same free draft, together with the
    // flag, flips it to paid correctly.
    const goodPatch = await patch(`/admin/components/${free.slug}`, adminCookie, {
      price: { amountMinor: 500, currency: 'EUR' },
      requiresPaymentForUpdate: true,
    })
    expect(goodPatch.status).toBe(200)

    const zeroPricePro = await createDraft({
      name: 'Zero Price Pro Component',
      accessTier: 'pro',
      price: { amountMinor: 0, currency: 'VND' },
    })
    expect(zeroPricePro.accessTier).toBe('pro')
    expect(zeroPricePro.price).toEqual({ amountMinor: 0, currency: 'VND' })
    expect(zeroPricePro.requiresPaymentForUpdate).toBe(false)

    const zeroPaidUpdate = await post('/admin/components', adminCookie, {
      name: 'Zero Paid Update',
      description: 'x',
      category: 'tool',
      price: { amountMinor: 0, currency: 'VND' },
      requiresPaymentForUpdate: true,
    })
    expect(zeroPaidUpdate.status).toBe(422)
  })

  test('accessTier defaults to free and patches without a price', async () => {
    const draft = await createDraft({ name: 'Tier Default Component' })
    expect(draft.accessTier).toBe('free')
    expect(draft.price).toBeNull()

    const createdPro = await createDraft({ name: 'Tier Pro Component', accessTier: 'pro' })
    expect(createdPro.accessTier).toBe('pro')
    expect(createdPro.price).toBeNull()

    const patched = await patch(`/admin/components/${draft.slug}`, adminCookie, {
      accessTier: 'pro',
    })
    expect(patched.status).toBe(200)
    expect((patched.body as ItemEnvelope).item.accessTier).toBe('pro')
    expect((patched.body as ItemEnvelope).item.price).toBeNull()
    expect((patched.body as ItemEnvelope).item.requiresPaymentForUpdate).toBe(false)

    const hidden = await get(`/components/${draft.slug}`)
    expect(hidden.status).toBe(404)

    const published = await post(`/admin/components/${draft.slug}/publish`, adminCookie)
    expect(published.status).toBe(200)

    const detail = await get(`/components/${draft.slug}`)
    expect(detail.status).toBe(200)
    expect(detailResponseSchema.parse(detail.body).item.accessTier).toBe('pro')

    const list = await get('/components')
    const items = listResponseSchema.parse(list.body).items
    expect(items.find((item) => item.slug === draft.slug)?.accessTier).toBe('pro')
  })

  test('Duplicate component name — slug gets a numeric suffix', async () => {
    const first = await createDraft({ name: 'Duplicate Name Component' })
    const second = await createDraft({ name: 'Duplicate Name Component' })
    expect(first.slug).not.toBe(second.slug)
    expect(second.slug).toBe(`${first.slug}-2`)
  })

  test('Duplicate 80-char slug — suffixed slug still fits the 80-char contract limit', async () => {
    const longName = 'A'.repeat(100) // slugify() caps the base at 80 chars
    const first = await createDraft({ name: longName })
    expect((first.slug as string).length).toBe(80)

    const second = await createDraft({ name: longName }) // 201, not 500
    expect((second.slug as string).length).toBeLessThanOrEqual(80)
    expect(second.slug).toBe(`${'a'.repeat(78)}-2`)
  })

  test('GET /admin/components/:slug returns draft details and rejects non-admin/missing', async () => {
    const draft = await createDraft({
      name: 'Admin Detail Draft',
      description: 'Full draft description for edit form.',
      tags: ['admin', 'draft'],
    })
    const slug = draft.slug as string

    const forbidden = await get(`/admin/components/${slug}`, userCookie)
    expect(forbidden.status).toBe(403)
    expect(apiErrorSchema.parse(forbidden.body).code).toBe('FORBIDDEN')

    const missing = await get('/admin/components/nonexistent-slug-384', adminCookie)
    expect(missing.status).toBe(404)
    expect(apiErrorSchema.parse(missing.body).code).toBe('NOT_FOUND')

    const ok = await get(`/admin/components/${slug}`, adminCookie)
    expect(ok.status).toBe(200)
    const parsed = adminComponentDetailResponseSchema.parse(ok.body)
    expect(parsed.item.slug).toBe(slug)
    expect(parsed.item.isPublished).toBe(false)
    expect(parsed.item.description).toBe('Full draft description for edit form.')
    expect(parsed.item.tags).toEqual(['admin', 'draft'])
  })

  test('GET /admin/stats returns component and user aggregates (admin only)', async () => {
    const forbidden = await get('/admin/stats', userCookie)
    expect(forbidden.status).toBe(403)

    const ok = await get('/admin/stats', adminCookie)
    expect(ok.status).toBe(200)
    const stats = adminStatsResponseSchema.parse(ok.body)
    expect(stats.components.total).toBe(stats.components.published + stats.components.draft)
    expect(stats.users.total).toBeGreaterThanOrEqual(2)
  })

  test('GET /admin/users supports pagination and role/q/plan filters (admin only)', async () => {
    const forbidden = await get('/admin/users', userCookie)
    expect(forbidden.status).toBe(403)

    const admins = await get('/admin/users?role=admin', adminCookie)
    expect(admins.status).toBe(200)
    const parsedAdmins = adminUsersListResponseSchema.parse(admins.body)
    expect(parsedAdmins.items.length).toBeGreaterThanOrEqual(1)
    expect(parsedAdmins.items.every((u) => u.role === 'admin')).toBe(true)

    const proOnly = await get('/admin/users?plan=pro', adminCookie)
    expect(proOnly.status).toBe(200)
    const parsedPro = adminUsersListResponseSchema.parse(proOnly.body)
    expect(parsedPro.items.every((u) => u.plan === 'pro')).toBe(true)
  })

  test('GET /admin/stats/installs enforces 401/403 and aggregates hourly/daily UTC buckets (#459)', async () => {
    const unauth = await get('/admin/stats/installs')
    expect(unauth.status).toBe(401)

    const forbidden = await get('/admin/stats/installs', userCookie)
    expect(forbidden.status).toBe(403)

    const invalid = await get('/admin/stats/installs?range=99d', adminCookie)
    expect(invalid.status).toBe(422)

    const createdItem = await createDraft({
      name: `Install Stats Test ${Date.now()}`,
      category: 'tool',
    })
    const slug = createdItem.slug as string
    const componentId = createdItem.id as string

    const now = new Date()
    const currentUtcHour = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours()),
    )
    const yesterdayUtcHour = new Date(currentUtcHour.getTime() - 24 * 60 * 60 * 1000)

    await dbHandle.db.insert(schema.componentInstallHourly).values([
      { componentId, bucketHour: currentUtcHour, source: 'shadcn', count: 3 },
      { componentId, bucketHour: currentUtcHour, source: 'registry', count: 2 },
      { componentId, bucketHour: yesterdayUtcHour, source: 'shadcn', count: 4 },
    ])

    const today = await get('/admin/stats/installs?range=today', adminCookie)
    expect(today.status).toBe(200)
    const parsedToday = adminInstallStatsResponseSchema.parse(today.body)
    expect(parsedToday.granularity).toBe('hour')
    expect(parsedToday.timezone).toBe('UTC')
    expect(parsedToday.series).toHaveLength(24)
    expect(parsedToday.bySource.shadcn).toBeGreaterThanOrEqual(3)
    expect(parsedToday.bySource.registry).toBeGreaterThanOrEqual(2)
    expect(parsedToday.byComponent.find((c) => c.slug === slug)?.installs).toBe(5)

    const yesterday = await get('/admin/stats/installs?range=yesterday', adminCookie)
    expect(yesterday.status).toBe(200)
    const parsedYesterday = adminInstallStatsResponseSchema.parse(yesterday.body)
    expect(parsedYesterday.series).toHaveLength(24)
    expect(parsedYesterday.byComponent.find((c) => c.slug === slug)?.installs).toBe(4)

    const sevenDays = await get('/admin/stats/installs?range=7d', adminCookie)
    expect(sevenDays.status).toBe(200)
    const parsed7d = adminInstallStatsResponseSchema.parse(sevenDays.body)
    expect(parsed7d.granularity).toBe('day')
    expect(parsed7d.series).toHaveLength(7)
    expect(parsed7d.byComponent.find((c) => c.slug === slug)?.installs).toBe(9)

    const thirtyDays = await get('/admin/stats/installs?range=30d', adminCookie)
    expect(thirtyDays.status).toBe(200)
    const parsed30d = adminInstallStatsResponseSchema.parse(thirtyDays.body)
    expect(parsed30d.series).toHaveLength(30)

    const listRes = await get('/admin/components?pageSize=48', adminCookie)
    expect(listRes.status).toBe(200)
    const listParsed = adminComponentsListResponseSchema.parse(listRes.body)
    const listed = listParsed.items.find((item) => item.slug === slug)
    expect(listed?.installCount).toBe(0)
  })

  test('GET /admin/components supports search, category, accessTier, published, and sort (#317)', async () => {
    const token = `srch317-${crypto.randomUUID().slice(0, 8)}`
    const wildcardMarker = `${token}-100%_val`

    const draftToolFree = await createDraft({
      name: `Zebra ${token}`,
      description: `Matches literal ${wildcardMarker} safely.`,
      category: 'tool',
      accessTier: 'free',
    })
    const pubUiPro = await createDraft({
      name: `Alpha ${token}`,
      description: `Published pro UI item for ${token}.`,
      category: 'react-component',
      accessTier: 'pro',
    })
    const draftUiFree = await createDraft({
      name: `Middle ${token}`,
      description: `Draft free UI item for ${token} without wildcard.`,
      category: 'react-component',
      accessTier: 'free',
    })

    const pubRes = await post(`/admin/components/${pubUiPro.slug as string}/publish`, adminCookie)
    expect(pubRes.status).toBe(200)

    const draftsRes = await get(
      `/admin/components?q=${encodeURIComponent(token)}&published=false&sort=name`,
      adminCookie,
    )
    expect(draftsRes.status).toBe(200)
    const drafts = adminComponentsListResponseSchema.parse(draftsRes.body)
    expect(drafts.total).toBe(2)
    expect(drafts.items.map((item) => item.slug)).toEqual([
      draftUiFree.slug as string,
      draftToolFree.slug as string,
    ])

    const proUiRes = await get(
      `/admin/components?q=${encodeURIComponent(token)}&category=react-component&accessTier=pro`,
      adminCookie,
    )
    expect(proUiRes.status).toBe(200)
    const proUi = adminComponentsListResponseSchema.parse(proUiRes.body)
    expect(proUi.total).toBe(1)
    expect(proUi.items[0]?.slug).toBe(pubUiPro.slug as string)

    const literalRes = await get(
      `/admin/components?q=${encodeURIComponent(wildcardMarker)}`,
      adminCookie,
    )
    expect(literalRes.status).toBe(200)
    const literal = adminComponentsListResponseSchema.parse(literalRes.body)
    expect(literal.total).toBe(1)
    expect(literal.items[0]?.slug).toBe(draftToolFree.slug as string)

    const invalidSort = await get('/admin/components?sort=bogus', adminCookie)
    expect(invalidSort.status).toBe(422)
    expect(apiErrorSchema.parse(invalidSort.body).code).toBe('VALIDATION_QUERY')
  })

  test('PATCH /admin/components/:slug manages deprecation flag and message (#316)', async () => {
    const draft = await createDraft({
      name: `Legacy Button ${crypto.randomUUID().slice(0, 8)}`,
      category: 'react-component',
    })
    const slug = draft.slug as string
    expect(draft.isDeprecated).toBe(false)
    expect(draft.deprecationMessage).toBeNull()

    const orphanMsg = await patch(`/admin/components/${slug}`, adminCookie, {
      deprecationMessage: 'Use Button v2',
    })
    expect(orphanMsg.status).toBe(422)
    expect(apiErrorSchema.parse(orphanMsg.body).code).toBe('VALIDATION_BODY')

    const deprecated = await patch(`/admin/components/${slug}`, adminCookie, {
      isDeprecated: true,
      deprecationMessage: 'Use Button v2 instead.',
    })
    expect(deprecated.status).toBe(200)
    const depItem = adminComponentDetailResponseSchema.parse(deprecated.body).item
    expect(depItem.isDeprecated).toBe(true)
    expect(depItem.deprecationMessage).toBe('Use Button v2 instead.')

    const renamed = await patch(`/admin/components/${slug}`, adminCookie, {
      name: `${draft.name as string} Renamed`,
    })
    expect(renamed.status).toBe(200)
    const renamedItem = adminComponentDetailResponseSchema.parse(renamed.body).item
    expect(renamedItem.isDeprecated).toBe(true)
    expect(renamedItem.deprecationMessage).toBe('Use Button v2 instead.')

    const adminList = await get(`/admin/components?q=${encodeURIComponent(slug)}`, adminCookie)
    expect(adminList.status).toBe(200)
    const listItem = adminComponentsListResponseSchema.parse(adminList.body).items[0]
    expect(listItem?.isDeprecated).toBe(true)

    const pub = await post(`/admin/components/${slug}/publish`, adminCookie)
    expect(pub.status).toBe(200)
    const publicDetail = await get(`/components/${slug}`)
    expect(publicDetail.status).toBe(200)
    const pubItem = detailResponseSchema.parse(publicDetail.body).item
    expect(pubItem.isDeprecated).toBe(true)
    expect(pubItem.deprecationMessage).toBe('Use Button v2 instead.')

    const cleared = await patch(`/admin/components/${slug}`, adminCookie, {
      isDeprecated: false,
    })
    expect(cleared.status).toBe(200)
    const clearedItem = adminComponentDetailResponseSchema.parse(cleared.body).item
    expect(clearedItem.isDeprecated).toBe(false)
    expect(clearedItem.deprecationMessage).toBeNull()
  })
})
