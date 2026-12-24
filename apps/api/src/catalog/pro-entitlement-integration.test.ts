/**
 * Integration tests cho end-to-end Pro entitlement xuyên qua auth, membership
 * helper và registry (#359) — Postgres THẬT.
 *
 * Cách chạy:
 *   - CI: service `postgres` của job quality inject `TEST_DATABASE_URL`
 *     (.github/workflows/ci.yml) — suite này chạy thật.
 *   - Local không có DB: `describe.skip` — `bun test` vẫn xanh.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { apiErrorSchema, registryResponseSchema } from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const AUTH_TEST_SECRET = 'pro-entitlement-test-secret-long-enough-32'
const AUTHOR_EMAIL = 'pro-entitlement-author@test.local'
const AUTH_TEST_EMAILS: string[] = [AUTHOR_EMAIL]

const PRO_SLUG = 'pro-entitlement-fixture'
const FREE_SLUG = 'free-entitlement-fixture'
const RELEASE_VERSION = '1.0.0'
const FILE_PATH = 'src/index.tsx'

const PRO_SOURCE =
  'export function ProEntitlementFixture() {\n  return <div data-tier="pro">PRO_SECRET_COMPONENT_SOURCE_359</div>\n}\n'
const FREE_SOURCE =
  'export function FreeEntitlementFixture() {\n  return <div data-tier="free">FREE_COMPONENT_SOURCE_359</div>\n}\n'

function checksum(content: string): string {
  return createHash('sha256').update(content).digest('hex')
}

interface ShadcnRegistryItemPayload {
  name: string
  files: Array<{ path: string; content: string; type: string }>
}

describeIntegration('end-to-end Pro entitlement across auth and registry (#359)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let registryRoot: string | undefined
  let closeServer: () => Promise<void> = async () => {}

  async function seedRelease(componentId: string, slug: string, content: string): Promise<void> {
    if (!registryRoot) throw new Error('registryRoot not initialized')
    const [release] = await dbHandle.db
      .insert(schema.componentReleases)
      .values({ componentId, version: RELEASE_VERSION })
      .returning()

    if (!release) throw new Error('Expected release row to be created')
    await dbHandle.db.insert(schema.componentReleaseFiles).values({
      releaseId: release.id,
      path: FILE_PATH,
      checksumSha256: checksum(content),
    })

    const filePath = join(registryRoot, slug, RELEASE_VERSION, FILE_PATH)
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, content, 'utf8')
  }

  async function createPat(cookie: string, name: string): Promise<{ id: string; token: string }> {
    const res = await fetch(`${baseUrl}/me/tokens`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ name, expiresInDays: 30 }),
    })
    expect(res.status).toBe(201)
    const payload = (await res.json()) as { token: string; item: { id: string } }
    return { id: payload.item.id, token: payload.token }
  }

  async function insertSubscription(
    userId: string,
    status: 'active' | 'canceled',
    currentPeriodEnd: Date,
  ): Promise<void> {
    await dbHandle.db.insert(schema.subscriptions).values({
      userId,
      plan: 'pro',
      billingInterval: 'month',
      status,
      currentPeriodEnd,
      provider: 'mock',
    })
  }

  async function expectAllowedBothRoutes(
    slug: string,
    expectedSource: string,
    headers?: Record<string, string>,
  ): Promise<void> {
    const registryRes = await fetch(`${baseUrl}/registry/${slug}`, { headers })
    expect(registryRes.status).toBe(200)
    const registryPayload = registryResponseSchema.parse(await registryRes.json())
    expect(registryPayload.item.slug).toBe(slug)
    expect(registryPayload.item.files).toEqual([{ path: FILE_PATH, content: expectedSource }])

    const shadcnRes = await fetch(`${baseUrl}/r/${slug}.json`, { headers })
    expect(shadcnRes.status).toBe(200)
    const shadcnPayload = (await shadcnRes.json()) as ShadcnRegistryItemPayload
    expect(shadcnPayload.name).toBe(slug)
    expect(shadcnPayload.files.some((f) => f.content === expectedSource)).toBe(true)
  }

  async function expectDeniedBothRoutes(
    expectedStatus: 401 | 403,
    expectedCode: 'UNAUTHENTICATED' | 'MEMBERSHIP_REQUIRED',
    headers?: Record<string, string>,
  ): Promise<void> {
    for (const path of [`/registry/${PRO_SLUG}`, `/r/${PRO_SLUG}.json`]) {
      const res = await fetch(`${baseUrl}${path}`, { headers })
      expect(res.status).toBe(expectedStatus)
      const rawText = await res.text()
      expect(rawText).not.toContain('PRO_SECRET_COMPONENT_SOURCE_359')
      expect(rawText).not.toContain('ProEntitlementFixture')
      const parsed = apiErrorSchema.parse(JSON.parse(rawText))
      expect(parsed.code).toBe(expectedCode)
    }
  }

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
    registryRoot = await mkdtemp(join(tmpdir(), 'pro-entitlement-registry-'))

    await dbHandle.db
      .delete(schema.components)
      .where(inArray(schema.components.slug, [PRO_SLUG, FREE_SLUG]))
    await dbHandle.db.delete(schema.users).where(eq(schema.users.email, AUTHOR_EMAIL))

    const [author] = await dbHandle.db
      .insert(schema.users)
      .values({ email: AUTHOR_EMAIL, name: 'entitlement-author' })
      .returning()

    if (!author) throw new Error('Expected fixture author row')
    const [proComponent, freeComponent] = await dbHandle.db
      .insert(schema.components)
      .values([
        {
          slug: PRO_SLUG,
          name: 'Pro Entitlement Fixture',
          description: 'Published Pro fixture component for entitlement integration tests.',
          category: 'react-component',
          tags: ['pro', 'fixture'],
          accessTier: 'pro',
          latestVersion: RELEASE_VERSION,
          isPublished: true,
          authorId: author.id,
        },
        {
          slug: FREE_SLUG,
          name: 'Free Entitlement Fixture',
          description: 'Published Free fixture component for entitlement integration tests.',
          category: 'react-component',
          tags: ['free', 'fixture'],
          accessTier: 'free',
          latestVersion: RELEASE_VERSION,
          isPublished: true,
          authorId: author.id,
        },
      ])
      .returning()

    if (!proComponent || !freeComponent) throw new Error('Expected fixture component rows')
    await seedRelease(proComponent.id, PRO_SLUG, PRO_SOURCE)
    await seedRelease(freeComponent.id, FREE_SLUG, FREE_SOURCE)

    const { app } = createServer({
      env: makeTestEnv({
        PORT: 0,
        DATABASE_URL: TEST_DB_URL,
        CORS_ORIGINS: undefined,
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
        MEMBERSHIP_MOCK_CHECKOUT_ENABLED: true,
      }),
      db: dbHandle,
      registryRoot,
    })

    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    baseUrl = `http://127.0.0.1:${port}`
    closeServer = () => shutdown({ server, db: dbHandle })
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    await dbHandle.db
      .delete(schema.components)
      .where(inArray(schema.components.slug, [PRO_SLUG, FREE_SLUG]))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, AUTH_TEST_EMAILS))
    if (registryRoot) await rm(registryRoot, { recursive: true, force: true })
    await closeServer()
  })

  test('0. guest can read a Free component release on both routes', async () => {
    await expectAllowedBothRoutes(FREE_SLUG, FREE_SOURCE)
  })

  test('1. guest is rejected with 401 UNAUTHENTICATED for a Pro component', async () => {
    await expectDeniedBothRoutes(401, 'UNAUTHENTICATED')
  })

  test('2. authenticated Free user cookie is rejected with 403 MEMBERSHIP_REQUIRED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await expectDeniedBothRoutes(403, 'MEMBERSHIP_REQUIRED', { cookie: user.cookie })
  })

  test('3. Pro active user via POST /membership/checkout can read Pro release', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    const checkout = await fetch(`${baseUrl}/membership/checkout`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: user.cookie },
      body: JSON.stringify({ provider: 'mock', interval: 'month' }),
    })
    expect(checkout.status).toBe(200)

    await expectAllowedBothRoutes(PRO_SLUG, PRO_SOURCE, { cookie: user.cookie })
  })

  test('4. canceled Pro user within currentPeriodEnd keeps 200 access', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() + 86_400_000))

    const cancel = await fetch(`${baseUrl}/membership/cancel`, {
      method: 'POST',
      headers: { cookie: user.cookie },
    })
    expect(cancel.status).toBe(200)

    await expectAllowedBothRoutes(PRO_SLUG, PRO_SOURCE, { cookie: user.cookie })
  })

  test('5. expired Pro user (current_period_end <= now) is rejected with 403 MEMBERSHIP_REQUIRED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() - 60_000))

    await expectDeniedBothRoutes(403, 'MEMBERSHIP_REQUIRED', { cookie: user.cookie })
  })

  test('6. valid PAT of active Pro user grants 200 access and updates last_used_at', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() + 86_400_000))
    const pat = await createPat(user.cookie, 'pro-cli-valid')

    await expectAllowedBothRoutes(PRO_SLUG, PRO_SOURCE, {
      authorization: `Bearer ${pat.token}`,
    })

    const patRow = await dbHandle.db.query.personalAccessTokens.findFirst({
      where: eq(schema.personalAccessTokens.id, pat.id),
    })
    expect(patRow?.lastUsedAt).not.toBeNull()
  })

  test('7. valid PAT of Free user is rejected with 403 MEMBERSHIP_REQUIRED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    const pat = await createPat(user.cookie, 'free-cli-valid')

    await expectDeniedBothRoutes(403, 'MEMBERSHIP_REQUIRED', {
      authorization: `Bearer ${pat.token}`,
    })
  })

  test('7b. valid PAT of expired Pro user is rejected with 403 MEMBERSHIP_REQUIRED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() - 60_000))
    const pat = await createPat(user.cookie, 'expired-pro-cli')

    await expectDeniedBothRoutes(403, 'MEMBERSHIP_REQUIRED', {
      authorization: `Bearer ${pat.token}`,
    })
  })

  test('8. revoked PAT is rejected with 401 UNAUTHENTICATED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() + 86_400_000))
    const pat = await createPat(user.cookie, 'revoked-pro-cli')

    const revoke = await fetch(`${baseUrl}/me/tokens/${pat.id}`, {
      method: 'DELETE',
      headers: { cookie: user.cookie },
    })
    expect(revoke.status).toBe(200)

    await expectDeniedBothRoutes(401, 'UNAUTHENTICATED', {
      authorization: `Bearer ${pat.token}`,
    })
  })

  test('9a. expired PAT (expires_at <= now) is rejected with 401 UNAUTHENTICATED', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() + 86_400_000))
    const pat = await createPat(user.cookie, 'expired-pat-cli')

    await dbHandle.db
      .update(schema.personalAccessTokens)
      .set({ expiresAt: new Date(Date.now() - 60_000) })
      .where(eq(schema.personalAccessTokens.id, pat.id))

    await expectDeniedBothRoutes(401, 'UNAUTHENTICATED', {
      authorization: `Bearer ${pat.token}`,
    })
  })

  test('9b. bogus Bearer tokens are rejected with 401 UNAUTHENTICATED', async () => {
    for (const token of ['cmp_pat_bogus', 'abc']) {
      await expectDeniedBothRoutes(401, 'UNAUTHENTICATED', {
        authorization: `Bearer ${token}`,
      })
    }
  })

  test('9c. invalid Bearer token with valid Pro session cookie still fails 401 (no cookie fallback)', async () => {
    const user = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await insertSubscription(user.payload.user.id, 'active', new Date(Date.now() + 86_400_000))

    await expectDeniedBothRoutes(401, 'UNAUTHENTICATED', {
      authorization: 'Bearer cmp_pat_bogus',
      cookie: user.cookie,
    })
  })

  test('10. admin without subscription can read Pro release via cookie', async () => {
    const admin = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await dbHandle.db
      .update(schema.users)
      .set({ role: 'admin' })
      .where(eq(schema.users.id, admin.payload.user.id))

    await expectAllowedBothRoutes(PRO_SLUG, PRO_SOURCE, { cookie: admin.cookie })
  })

  test('10b. admin without subscription can read Pro release via PAT', async () => {
    const admin = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    await dbHandle.db
      .update(schema.users)
      .set({ role: 'admin' })
      .where(eq(schema.users.id, admin.payload.user.id))
    const pat = await createPat(admin.cookie, 'admin-pat-cli')

    await expectAllowedBothRoutes(PRO_SLUG, PRO_SOURCE, {
      authorization: `Bearer ${pat.token}`,
    })
  })
})
