/**
 * Integration tests cho catalog read endpoints (#31) — Postgres THẬT.
 *
 * Cách chạy:
 *   - CI: service `postgres` của job quality inject `TEST_DATABASE_URL`
 *     (.github/workflows/ci.yml) — suite này chạy thật.
 *   - Local không có DB: `describe.skip` — `bun test` vẫn xanh (gates không
 *     phụ thuộc Docker).
 *
 * Pattern tái dùng migration thật của repo (`bun run db:migrate` =
 * drizzle-kit) trên DB sạch + seed nhỏ + HTTP thật qua `app.listen(0)` —
 * khớp pattern bootstrap.test.ts của #29.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import {
  apiErrorSchema,
  componentSchema,
  detailResponseSchema,
  listResponseSchema,
  registryResponseSchema,
} from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import express from 'express'
import type { MarketplaceAuth } from '../auth/config'
import { requireAuth, requireRole } from '../auth/guards'
import { type AuthUserPayload, registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const SEED_SLUGS = [
  'hero-section',
  'giant-tooltip',
  'hidden-draft',
  'anonymous-row',
  'checksum-mismatch',
]
const PRODUCTION_CATALOG_SLUGS = ['image-accordion', 'stone-skip', 'stacked-bars', 'glass-bubble']
/** Seeded by migration 0012; every one is Pro except Command Vault. */
const CRAFT_CATALOG_SLUGS = [
  'vernier-ruler',
  'paper-fold',
  'vinyl-sleeve',
  'command-vault',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
]
const PRO_SLUGS = new Set([
  'giant-tooltip',
  'glass-bubble',
  ...CRAFT_CATALOG_SLUGS.filter((slug) => slug !== 'command-vault'),
])
const AUTH_TEST_SECRET = 'auth-integration-test-secret-long-enough-32'
const AUTH_TEST_EMAILS: string[] = []
const HERO_SOURCE =
  'export function HeroSection() {\n  return <section aria-label="Hero section">Example registry fixture</section>\n}\n'
const HERO_STYLES = '.hero-section {\n  display: grid;\n  min-height: 20rem;\n}\n'
const MISMATCH_SOURCE = 'CHECKSUM_MISMATCH_SOURCE_MUST_NOT_BE_RETURNED'
const ANONYMOUS_LATEST_SOURCE = 'UNRECORDED_LATEST_SOURCE_MUST_NOT_BE_RETURNED'

function checksum(content: string): string {
  return createHash('sha256').update(content).digest('hex')
}

type SignUpPayload = { token: string | null; user: AuthUserPayload }

describeIntegration('catalog endpoints (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return // safety for non-bun runners

  let dbHandle: DatabaseHandle
  let auth: MarketplaceAuth
  let baseUrl: string
  let registryRoot: string | undefined
  let closeServer: () => Promise<void> = async () => {}

  beforeAll(async () => {
    // 1. Migration thật của repo trên DB sạch (drizzle-kit đọc DATABASE_URL).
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

    // 2. Seed catalog rows and release-ledger cases.
    await dbHandle.db.delete(schema.components).where(inArray(schema.components.slug, SEED_SLUGS))
    await dbHandle.db
      .delete(schema.users)
      .where(eq(schema.users.email, 'catalog-author@test.local'))

    const [author] = await dbHandle.db
      .insert(schema.users)
      .values({ email: 'catalog-author@test.local', name: 'van-dev' })
      .returning()

    await dbHandle.db.insert(schema.components).values([
      {
        slug: 'hero-section',
        name: 'Hero Section',
        description: 'A responsive hero section with an overlay title.',
        category: 'react-component',
        tags: ['ui', 'hero'],
        latestVersion: '1.2.3',
        isPublished: true,
        authorId: author?.id,
      },
      {
        slug: 'giant-tooltip',
        name: 'Giant Tooltip',
        description: 'x'.repeat(450),
        category: 'animation',
        tags: [],
        latestVersion: '0.3.1',
        isPublished: true,
        priceAmountMinor: 499,
        priceCurrency: 'USD',
        requiresPaymentForUpdate: true,
        accessTier: 'pro',
        authorId: author?.id,
      },
      {
        slug: 'anonymous-row',
        name: 'Anonymous Row',
        description: null,
        category: 'tool',
        tags: [],
        latestVersion: '1.0.0',
        isPublished: true,
        authorId: null,
      },
      {
        slug: 'checksum-mismatch',
        name: 'Checksum Mismatch',
        description: 'Its release ledger checksum is intentionally wrong.',
        category: 'tool',
        tags: [],
        latestVersion: '1.0.0',
        isPublished: true,
        authorId: author?.id,
      },
      {
        slug: 'hidden-draft',
        name: 'Hidden Draft',
        description: 'Not published yet.',
        category: 'tool',
        tags: [],
        latestVersion: '0.1.0',
        isPublished: false,
        authorId: author?.id,
      },
    ])

    const registryComponents = await dbHandle.db
      .select({ id: schema.components.id, slug: schema.components.slug })
      .from(schema.components)
      .where(inArray(schema.components.slug, SEED_SLUGS))
    const componentId = (slug: string): string => {
      const row = registryComponents.find((component) => component.slug === slug)
      if (!row) throw new Error(`Missing registry test component: ${slug}`)
      return row.id
    }

    const registryReleases = await dbHandle.db
      .insert(schema.componentReleases)
      .values([
        { componentId: componentId('hero-section'), version: '1.2.3' },
        { componentId: componentId('checksum-mismatch'), version: '1.0.0' },
        { componentId: componentId('anonymous-row'), version: '0.9.0' },
      ])
      .returning({
        id: schema.componentReleases.id,
        componentId: schema.componentReleases.componentId,
      })
    const releaseId = (slug: string): string => {
      const release = registryReleases.find((entry) => entry.componentId === componentId(slug))
      if (!release) throw new Error(`Missing registry test release: ${slug}`)
      return release.id
    }

    await dbHandle.db.insert(schema.componentReleaseFiles).values([
      {
        releaseId: releaseId('hero-section'),
        path: 'index.tsx',
        checksumSha256: checksum(HERO_SOURCE),
      },
      {
        releaseId: releaseId('hero-section'),
        path: 'styles.css',
        checksumSha256: checksum(HERO_STYLES),
      },
      {
        releaseId: releaseId('checksum-mismatch'),
        path: 'index.tsx',
        checksumSha256: '0'.repeat(64),
      },
      {
        releaseId: releaseId('anonymous-row'),
        path: 'index.tsx',
        checksumSha256: checksum('OLDER_RELEASE_SOURCE'),
      },
    ])

    const testRegistryRoot = await mkdtemp(join(tmpdir(), 'marketplace-registry-integration-'))
    registryRoot = testRegistryRoot
    const writeRegistryFile = async (
      slug: string,
      version: string,
      path: string,
      content: string,
    ): Promise<void> => {
      const filePath = join(testRegistryRoot, slug, version, ...path.split('/'))
      await mkdir(dirname(filePath), { recursive: true })
      await writeFile(filePath, content)
    }
    await Promise.all([
      writeRegistryFile('hero-section', '1.2.3', 'index.tsx', HERO_SOURCE),
      writeRegistryFile('hero-section', '1.2.3', 'styles.css', HERO_STYLES),
      writeRegistryFile('checksum-mismatch', '1.0.0', 'index.tsx', MISMATCH_SOURCE),
      writeRegistryFile('anonymous-row', '0.9.0', 'index.tsx', 'OLDER_RELEASE_SOURCE'),
      writeRegistryFile('anonymous-row', '1.0.0', 'index.tsx', ANONYMOUS_LATEST_SOURCE),
    ])

    // 3. HTTP thật trên port ephemeral (pattern #29).
    const { app, auth: configuredAuth } = createServer({
      env: makeTestEnv({
        PORT: 0,
        DATABASE_URL: TEST_DB_URL,
        CORS_ORIGINS: undefined,
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
      registryRoot: testRegistryRoot,
    })
    if (!configuredAuth) throw new Error('Better Auth was not configured for integration tests')
    auth = configuredAuth
    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    baseUrl = `http://127.0.0.1:${port}`
    closeServer = () => shutdown({ server, db: dbHandle })
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    await dbHandle.db.delete(schema.components).where(inArray(schema.components.slug, SEED_SLUGS))
    await dbHandle.db
      .delete(schema.users)
      .where(inArray(schema.users.email, ['catalog-author@test.local', ...AUTH_TEST_EMAILS]))
    await closeServer()
    if (registryRoot) await rm(registryRoot, { recursive: true, force: true })
  })

  /** Helpers: fetch + envelope parse. */
  const get = async (path: string): Promise<{ status: number; body: unknown }> => {
    const res = await fetch(`${baseUrl}${path}`)
    return { status: res.status, body: await res.json() }
  }

  // Signs up, follows the dev-transport verification link, then signs in —
  // required since `requireEmailVerification: true` means sign-up alone no
  // longer returns a session (see ../auth/test-helpers.ts).
  const register = () => registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)

  test('GET /components → 200 list envelope, published-only, contract-valid items', async () => {
    const { status, body } = await get('/components')
    expect(status).toBe(200)
    const parsed = listResponseSchema.parse(body)
    expect(parsed.page).toBe(1)
    expect(parsed.pageSize).toBe(12)
    // The seeded catalog (0009 + 0012) plus fixtures is more than one default
    // page, so the slug and tier checks read one large page.
    const all = await get('/components?pageSize=48')
    expect(all.status).toBe(200)
    const allParsed = listResponseSchema.parse(all.body)
    expect(allParsed.items.map((item) => item.slug)).toEqual(
      expect.arrayContaining([
        ...PRODUCTION_CATALOG_SLUGS,
        ...CRAFT_CATALOG_SLUGS,
        'anonymous-row',
        'checksum-mismatch',
        'giant-tooltip',
        'hero-section',
      ]),
    )
    expect(allParsed.items.map((item) => item.slug)).not.toContain('hidden-draft')
    expect(allParsed.total).toBe(allParsed.items.length)
    for (const item of allParsed.items) {
      // Contrast: parse từ response THẬT (không phải fixture) — contract sống.
      void componentSchema.parse(item)
      expect(item.accessTier).toBe(PRO_SLUGS.has(item.slug) ? 'pro' : 'free')
      expect(Object.keys(item as Record<string, unknown>).some((k) => k === 'createdAt')).toBe(
        false,
      )
      expect(Object.keys(item as Record<string, unknown>).some((k) => k === 'authorId')).toBe(false)
    }
  })

  test('Giant Tooltip giá trị nullable + stripe đúng (summary derive + anonymous)', async () => {
    const { body } = await get('/components/anonymous-row')
    const parsed = detailResponseSchema.parse(body)
    expect(parsed.item.author).toBe('anonymous') // authorId null (D6)
    // description null → fallback name cho cả summary + description (#41 A).
    expect(parsed.item.summary).toBe('Anonymous Row')
    expect(parsed.item.description).toBe('Anonymous Row')
    expect(parsed.item.category).toBe('tool')
  })

  test('GET /components?q=hero — q khớp name', async () => {
    const parsed = listResponseSchema.parse((await get('/components?q=hero')).body)
    expect(parsed.total).toBe(1)
    expect(parsed.items[0]?.slug).toBe('hero-section')
  })

  test('GET /components?q=overlay — q khớp description', async () => {
    const parsed = listResponseSchema.parse((await get('/components?q=overlay')).body)
    expect(parsed.total).toBe(1)
    expect(parsed.items[0]?.slug).toBe('hero-section')
  })

  test('GET /components?category=animation — exact enum filter', async () => {
    const parsed = listResponseSchema.parse((await get('/components?category=animation')).body)
    expect(parsed.items.every((item) => item.category === 'animation')).toBe(true)
    expect(parsed.items.map((item) => item.slug)).toEqual(
      expect.arrayContaining(['giant-tooltip', 'image-accordion', 'stone-skip', 'glass-bubble']),
    )
  })

  test('GET /components?sort=name — trang ASC theo name', async () => {
    const parsed = listResponseSchema.parse((await get('/components?sort=name')).body)
    const names = parsed.items.map((item) => item.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })

  test('GET /components?page=2&pageSize=2 — pagination SQL thật', async () => {
    const parsed = listResponseSchema.parse(
      (await get('/components?sort=name&page=2&pageSize=2')).body,
    )
    const all = listResponseSchema.parse((await get('/components?sort=name&pageSize=48')).body)
    expect(parsed.page).toBe(2)
    expect(parsed.pageSize).toBe(2)
    expect(parsed.total).toBe(all.total) // total là tổng, không phải page size
    expect(parsed.items).toEqual(all.items.slice(2, 4))
  })

  test('GET /components?category=general — 422 VALIDATION_QUERY envelope', async () => {
    const { status, body } = await get('/components?category=general')
    expect(status).toBe(422)
    const envelope = apiErrorSchema.parse(body)
    expect(envelope.code).toBe('VALIDATION_QUERY')
    expect(envelope.details?.length).toBeGreaterThan(0)
  })

  test('GET /components?page=0 — 422 (biên contract pagination)', async () => {
    const { status, body } = await get('/components?page=0')
    expect(status).toBe(422)
    expect(apiErrorSchema.parse(body).code).toBe('VALIDATION_QUERY')
  })

  test('GET /components/hero-section — 200 detail, contract live', async () => {
    const { status, body } = await get('/components/hero-section')
    expect(status).toBe(200)
    const parsed = detailResponseSchema.parse(body)
    expect(parsed.item.slug).toBe('hero-section')
    expect(parsed.item.author).toBe('van-dev')
    // Interim summary derive = prefix của description.
    expect(parsed.item.description.startsWith(parsed.item.summary)).toBe(true)
  })

  test('GET /components/hidden-draft — 404 (draft không lộ qua detail)', async () => {
    const { status, body } = await get('/components/hidden-draft')
    expect(status).toBe(404)
    const envelope = apiErrorSchema.parse(body)
    expect(envelope.code).toBe('NOT_FOUND')
  })

  test('GET /components/nope — 404 NOT_FOUND envelope', async () => {
    const { status, body } = await get('/components/nope')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
  })

  test('GET /components/HeroSection — slug không kebab-case → 404 (không chạm DB)', async () => {
    const { status, body } = await get('/components/HeroSection')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
  })

  test('GET /registry/hero-section → trả đủ source cho bản Free đúng latest_version', async () => {
    const { status, body } = await get('/registry/hero-section')
    expect(status).toBe(200)
    const parsed = registryResponseSchema.parse(body)
    expect(parsed.item.slug).toBe('hero-section')
    expect(parsed.item.version).toBe('1.2.3')
    expect(parsed.item.files).toEqual([
      { path: 'index.tsx', content: HERO_SOURCE },
      { path: 'styles.css', content: HERO_STYLES },
    ])
    expect(parsed.item.checksums).toEqual({
      'index.tsx': checksum(HERO_SOURCE),
      'styles.css': checksum(HERO_STYLES),
    })
  })

  test('GET /registry/giant-tooltip → Pro requires auth, without returning source', async () => {
    const { status, body } = await get('/registry/giant-tooltip')
    expect(status).toBe(401)
    expect(apiErrorSchema.parse(body).code).toBe('UNAUTHENTICATED')
    expect(JSON.stringify(body)).not.toContain('PRO_SOURCE_MUST_NOT_BE_EXPOSED')
  })

  test('GET /registry/hidden-draft → 404 and never exposes draft source', async () => {
    const { status, body } = await get('/registry/hidden-draft')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
    expect(JSON.stringify(body)).not.toContain('DRAFT_SOURCE_MUST_NOT_BE_EXPOSED')
  })

  test('GET /registry/checksum-mismatch → 500 without exposing unverified file bytes', async () => {
    const { status, body } = await get('/registry/checksum-mismatch')
    expect(status).toBe(500)
    expect(apiErrorSchema.parse(body).code).toBe('REGISTRY_RELEASE_INVALID')
    expect(JSON.stringify(body)).not.toContain(MISMATCH_SOURCE)
  })

  test('GET /registry/anonymous-row → 404 when only an older release is recorded', async () => {
    const { status, body } = await get('/registry/anonymous-row')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
    expect(JSON.stringify(body)).not.toContain(ANONYMOUS_LATEST_SOURCE)
  })

  test('GET /registry/anonymous-row?version=0.9.0 → 200 returns pinned older release', async () => {
    const { status, body } = await get('/registry/anonymous-row?version=0.9.0')
    expect(status).toBe(200)
    const parsed = registryResponseSchema.parse(body)
    expect(parsed.item.slug).toBe('anonymous-row')
    expect(parsed.item.version).toBe('0.9.0')
    expect(parsed.item.files).toEqual([{ path: 'index.tsx', content: 'OLDER_RELEASE_SOURCE' }])
  })

  test('GET /registry/hero-section?version=9.9.9 → 404 when pinned version is missing', async () => {
    const { status, body } = await get('/registry/hero-section?version=9.9.9')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
  })

  test('GET /registry/hero-section?version=invalid → 422 VALIDATION_QUERY', async () => {
    const { status, body } = await get('/registry/hero-section?version=invalid')
    expect(status).toBe(422)
    expect(apiErrorSchema.parse(body).code).toBe('VALIDATION_QUERY')
  })

  test('GET /registry/giant-tooltip?version=1.0.0 → Pro gate still rejects unauthenticated', async () => {
    const { status, body } = await get('/registry/giant-tooltip?version=1.0.0')
    expect(status).toBe(401)
    expect(apiErrorSchema.parse(body).code).toBe('UNAUTHENTICATED')
  })

  test('GET /r/registry.json → lists published components in shadcn index format', async () => {
    const { status, body } = await get('/r/registry.json')
    expect(status).toBe(200)
    const index = body as { name: string; items: Array<{ name: string }> }
    expect(index.name).toBe('luva')
    expect(index.items.map((item) => item.name)).toContain('hero-section')
    expect(index.items.map((item) => item.name)).not.toContain('hidden-draft')
  })

  test('GET /r/hero-section.json → returns shadcn registry-item.json', async () => {
    const { status, body } = await get('/r/hero-section.json')
    expect(status).toBe(200)
    const item = body as {
      name: string
      version: string
      dependencies?: string[]
      registryDependencies?: string[]
      files: Array<{ path: string; content: string; type: string; target?: string }>
    }
    expect(item.name).toBe('hero-section')
    expect(item.version).toBe('1.2.3')
    expect(item.dependencies).toBeUndefined()
    expect(item.registryDependencies).toBeUndefined()
    expect(item.files).toEqual([
      {
        path: 'index.tsx',
        content: HERO_SOURCE,
        type: 'registry:component',
        target: 'components/luva/hero-section/index.tsx',
      },
      {
        path: 'styles.css',
        content: HERO_STYLES,
        type: 'registry:style',
        target: 'components/luva/hero-section/styles.css',
      },
    ])
  })

  test('GET /r/hero-section.json → exposes validated dependencies from release.json and rejects invalid ones', async () => {
    if (!registryRoot) throw new Error('registryRoot not initialized')
    const manifestPath = join(registryRoot, 'hero-section', '1.2.3', 'release.json')
    const sharedDir = join(registryRoot, '_shared')
    try {
      await mkdir(sharedDir)
      await writeFile(join(sharedDir, 'frame-loop.ts'), 'export const loop = 1\n')
      await writeFile(
        manifestPath,
        JSON.stringify({
          slug: 'hero-section',
          version: '1.2.3',
          dependencies: ['gsap@^3.12.0', 'lucide-react'],
          registryDependencies: ['@luva/frame-loop', 'button'],
        }),
      )
      const validRes = await get('/r/hero-section.json')
      expect(validRes.status).toBe(200)
      const item = validRes.body as {
        dependencies?: string[]
        registryDependencies?: string[]
        files: Array<{ path: string; target?: string }>
      }
      expect(item.dependencies).toEqual(['gsap@^3.12.0', 'lucide-react'])
      expect(item.registryDependencies).toEqual(['button'])
      expect(item.files.at(-1)?.target).toBe('lib/luva/frame-loop.ts')
      expect(item.files.map((f) => f.path)).not.toContain('release.json')

      await writeFile(
        manifestPath,
        JSON.stringify({
          slug: 'hero-section',
          version: '1.2.3',
          dependencies: ['--registry=https://evil.test'],
        }),
      )
      const invalidRes = await get('/r/hero-section.json')
      expect(invalidRes.status).toBe(500)
      expect(apiErrorSchema.parse(invalidRes.body).code).toBe('REGISTRY_RELEASE_INVALID')
    } finally {
      await rm(manifestPath, { force: true })
      await rm(sharedDir, { recursive: true, force: true })
    }
  })

  test('GET /r/giant-tooltip.json → Pro requires auth', async () => {
    const { status, body } = await get('/r/giant-tooltip.json')
    expect(status).toBe(401)
    expect(apiErrorSchema.parse(body).code).toBe('UNAUTHENTICATED')
  })

  test('GET /r/hero-section.json counts one install per person and day, and GET /components?sort=popular orders by it', async () => {
    const before = await get('/components/hero-section')
    expect(before.status).toBe(200)
    const beforeCount = (before.body as { item: { installCount?: number } }).item.installCount ?? 0

    // `shadcn add` fetches the item twice, and the web Code tab reads /registry/:slug.
    await dbHandle.db.delete(schema.componentInstallers)
    expect((await get('/registry/hero-section')).status).toBe(200)
    expect((await get('/r/hero-section.json')).status).toBe(200)
    expect((await get('/r/hero-section.json')).status).toBe(200)

    // Increment is awaited before 200 so the subsequent read is deterministic
    const after = await get('/components/hero-section')
    expect(after.status).toBe(200)
    expect((after.body as { item: { installCount?: number } }).item.installCount).toBe(
      beforeCount + 1,
    )

    const popular = await get('/components?sort=popular')
    expect(popular.status).toBe(200)
    const items = (popular.body as { items: Array<{ slug: string }> }).items
    expect(items[0]?.slug).toBe('hero-section')
  })

  test('GET /llms.txt → lists published components and excludes drafts', async () => {
    const response = await fetch(`${baseUrl}/llms.txt`)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/plain')
    const text = await response.text()
    expect(text).toContain('# Luva UI')
    expect(text).toContain('/r/hero-section.md')
    expect(text).toContain('/r/giant-tooltip.md')
    expect(text).not.toContain('hidden-draft')
  })

  test('GET /r/hero-section.md → returns markdown with install command and free source', async () => {
    const response = await fetch(`${baseUrl}/r/hero-section.md`)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/markdown')
    const md = await response.text()
    expect(md).toContain('npx shadcn@latest add')
    expect(md).toContain('hero-section.json')
    expect(md).toContain(HERO_SOURCE)
  })

  test('GET /r/giant-tooltip.md → returns Pro metadata without leaking source code', async () => {
    const response = await fetch(`${baseUrl}/r/giant-tooltip.md`)
    expect(response.status).toBe(200)
    const md = await response.text()
    expect(md).toContain('**Pro** component')
    expect(md).not.toContain('PRO_SOURCE_MUST_NOT_BE_EXPOSED')
  })

  test('GET /r/:slug.prompt.md → 200 for guests, without source for Pro', async () => {
    const free = await fetch(`${baseUrl}/r/hero-section.prompt.md`)
    expect(free.status).toBe(200)
    expect(free.headers.get('content-type')).toContain('text/markdown')
    expect(await free.text()).toContain('npx luva-ui add hero-section')
    const pro = await fetch(`${baseUrl}/r/giant-tooltip.prompt.md`)
    expect(pro.status).toBe(200)
    const prompt = await pro.text()
    expect(prompt).toContain('npx luva-ui add @luva/giant-tooltip')
    expect(prompt).not.toContain('PRO_SOURCE_MUST_NOT_BE_EXPOSED')
    for (const slug of ['hidden-draft', 'no-such-component']) {
      expect((await fetch(`${baseUrl}/r/${slug}.prompt.md`)).status).toBe(404)
    }
  })

  test('llms.txt and .md links are absolute and answer 200', async () => {
    const index = await (await fetch(`${baseUrl}/llms.txt`)).text()
    expect(index).toContain(`${baseUrl}/r/registry.json`)
    const link = index.match(/\((\S+\/r\/hero-section\.md)\)/)?.[1] ?? ''
    expect(link).toBe(`${baseUrl}/r/hero-section.md`)
    const markdown = await fetch(link)
    expect(markdown.status).toBe(200)
    const install = (await markdown.text()).match(/shadcn@latest add (\S+)/)?.[1] ?? ''
    expect((await fetch(install)).status).toBe(200)
  })

  test('on Vercel the root /llms.txt and .md links use https and /api', async () => {
    const original = process.env.VERCEL
    process.env.VERCEL = '1'
    const { app } = createServer({
      env: makeTestEnv({ PORT: 0, DATABASE_URL: TEST_DB_URL }),
      db: dbHandle,
      registryRoot,
    })
    const vercel = app.listen(0)
    try {
      const port = (vercel.address() as { port: number }).port
      for (const path of ['/llms.txt', '/api/llms.txt']) {
        const text = await (await fetch(`http://127.0.0.1:${port}${path}`)).text()
        expect(text).toContain(`https://127.0.0.1:${port}/api/r/hero-section.md`)
        expect(text).not.toContain('http://')
      }
      const markdown = await fetch(`http://127.0.0.1:${port}/api/r/hero-section.md`)
      expect(await markdown.text()).toContain(
        `npx shadcn@latest add https://127.0.0.1:${port}/api/r/hero-section.json`,
      )
    } finally {
      if (original === undefined) delete process.env.VERCEL
      else process.env.VERCEL = original
      await new Promise((resolve) => vercel.close(resolve))
    }
  })

  test('GET /r/stacked-bars.json → docs tell the user how to import the installed file', async () => {
    // The packaged registry, not the fixtures of this suite.
    const { app } = createServer({
      env: makeTestEnv({ PORT: 0, DATABASE_URL: TEST_DB_URL }),
      db: dbHandle,
    })
    const server = app.listen(0)
    try {
      const { port } = server.address() as { port: number }
      const response = await fetch(`http://127.0.0.1:${port}/r/stacked-bars.json`)
      expect(response.status).toBe(200)
      expect(((await response.json()) as { docs?: string }).docs).toContain(
        "from '@/components/luva/stacked-bars/stacked-bars'",
      )
    } finally {
      await new Promise((resolve) => server.close(resolve))
    }
  })

  test('GET /r/hidden-draft.md → returns 404 NOT_FOUND', async () => {
    const { status, body } = await get('/r/hidden-draft.md')
    expect(status).toBe(404)
    expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
  })

  test('signup returns full user contract (role dropped, no session) while unverified; session arrives after verify+signin', async () => {
    const email = `auth-${crypto.randomUUID()}@test.local`
    const password = 'correct-horse-auth-test'
    AUTH_TEST_EMAILS.push(email)

    // Sign-up itself: requireEmailVerification:true means no session yet
    // (Better Auth's own shouldSkipAutoSignIn — see auth/config.ts).
    const signUpResponse = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Auth Integration User', email, password, role: 'admin' }),
    })
    expect(signUpResponse.status).toBe(200)
    const signUpPayload = (await signUpResponse.json()) as SignUpPayload
    expect(signUpPayload.token).toBeNull()
    expect(signUpPayload.user.id).toMatch(/^[0-9a-f-]{36}$/i)
    expect(signUpPayload.user.name).toBe('Auth Integration User')
    expect(signUpPayload.user.email).toBe(email)
    expect(Object.hasOwn(signUpPayload.user, 'image')).toBe(true)
    expect(signUpPayload.user.image === null || typeof signUpPayload.user.image === 'string').toBe(
      true,
    )
    expect(signUpPayload.user.emailVerified).toBe(false)
    expect(signUpPayload.user.role).toBe('user') // client-sent 'admin' dropped
    expect(signUpResponse.headers.get('set-cookie')).toBeNull()

    const userKeys = Object.keys(signUpPayload.user)
    for (const sensitiveKey of [
      'password',
      'passwordHash',
      'password_hash',
      'sessionToken',
      'token',
    ]) {
      expect(userKeys).not.toContain(sensitiveKey)
    }
    expect(JSON.stringify(signUpPayload.user)).not.toContain(password)

    const unverifiedSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    expect(unverifiedSignIn.status).toBe(403) // EMAIL_NOT_VERIFIED

    // Verify (via the dev-transport log helper) + sign in — now it works.
    const created = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    const sessionResponse = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: created.cookie },
    })
    expect(sessionResponse.status).toBe(200)
    const sessionPayload = (await sessionResponse.json()) as { user: AuthUserPayload }
    expect(sessionPayload.user).toMatchObject({
      id: created.payload.user.id,
      email: created.email,
      emailVerified: true,
      role: 'user',
    })
  })

  test('get-session returns null for guest and invalid cookie', async () => {
    const guest = await fetch(`${baseUrl}/api/auth/get-session`)
    expect(guest.status).toBe(200)
    expect(await guest.json()).toBeNull()

    const created = await register()
    const cookieName = created.cookie.split('=', 1)[0]
    const invalid = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: `${cookieName}=invalid` },
    })
    expect(invalid.status).toBe(200)
    expect(await invalid.json()).toBeNull()
  })

  test('signin accepts the right password and returns Better Auth error unchanged for a wrong one', async () => {
    const created = await register()
    const wrong = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: created.email, password: 'incorrect-password' }),
    })
    expect(wrong.status).toBe(401)
    const wrongBody = await wrong.json()
    expect(apiErrorSchema.safeParse(wrongBody).success).toBe(false)
    expect(JSON.stringify(wrongBody)).not.toContain('incorrect-password')
    expect(JSON.stringify(wrongBody)).not.toContain('stack')

    const correct = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: created.email, password: created.password }),
    })
    expect(correct.status).toBe(200)
    expect(correct.headers.get('set-cookie')).toContain('HttpOnly')
    const correctPayload = (await correct.json()) as SignUpPayload
    expect(correctPayload.user.email).toBe(created.email)
    expect(correctPayload.user.role).toBe('user')
  })

  test('duplicate signup returns a generic synthetic response, not an error (anti email-enumeration)', async () => {
    const created = await register()
    const duplicate = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Auth Integration User',
        email: created.email,
        password: created.password,
      }),
    })
    // With requireEmailVerification:true, Better Auth's own
    // shouldReturnGenericDuplicateResponse logic fires: duplicate sign-up no
    // longer 422s, it returns 200 with a synthetic unverified user so a
    // caller can't use signup to probe which emails already exist.
    expect(duplicate.status).toBe(200)
    const payload = (await duplicate.json()) as SignUpPayload
    expect(payload.token).toBeNull()
    expect(payload.user.email).toBe(created.email)
    expect(payload.user.emailVerified).toBe(false)
  })

  test('signout invalidates the prior session; expired session becomes guest', async () => {
    const created = await register()
    const signedOut = await fetch(`${baseUrl}/api/auth/sign-out`, {
      method: 'POST',
      headers: { cookie: created.cookie },
    })
    expect(signedOut.status).toBe(200)
    expect(signedOut.headers.get('set-cookie')).toContain('Max-Age=0')

    const oldSession = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: created.cookie },
    })
    expect(await oldSession.json()).toBeNull()

    const expiring = await register()
    const user = await dbHandle.db.query.users.findFirst({
      where: eq(schema.users.email, expiring.email),
    })
    expect(user).toBeDefined()
    if (!user) throw new Error('Auth test user was not persisted')
    await dbHandle.db
      .update(schema.sessions)
      .set({ expiresAt: new Date(Date.now() - 1_000) })
      .where(eq(schema.sessions.userId, user.id))

    const expired = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: expiring.cookie },
    })
    expect(expired.status).toBe(200)
    expect(await expired.json()).toBeNull()
  })

  test('get-session returns each server role and guards use exact role matches', async () => {
    const roleCookies = new Map<'user' | 'seller' | 'admin', string>()
    for (const role of ['user', 'seller', 'admin'] as const) {
      const created = await register()
      const user = await dbHandle.db.query.users.findFirst({
        where: eq(schema.users.email, created.email),
      })
      if (!user) throw new Error('Auth test user was not persisted')
      await dbHandle.db.update(schema.users).set({ role }).where(eq(schema.users.id, user.id))

      const sessionResponse = await fetch(`${baseUrl}/api/auth/get-session`, {
        headers: { cookie: created.cookie },
      })
      expect(sessionResponse.status).toBe(200)
      const payload = (await sessionResponse.json()) as { user: AuthUserPayload }
      expect(payload.user.role).toBe(role)
      roleCookies.set(role, created.cookie)
    }

    const guardApp = express()
    guardApp.get('/seller', requireAuth(auth), requireRole('seller'), (req, res) => {
      res.json({ role: req.authSession?.user.role })
    })
    guardApp.get('/admin', requireAuth(auth), requireRole('admin'), (req, res) => {
      res.json({ role: req.authSession?.user.role })
    })
    const guardServer = guardApp.listen(0)
    const guardPort = (guardServer.address() as { port: number }).port
    const guardUrl = `http://127.0.0.1:${guardPort}`

    try {
      const guest = await fetch(`${guardUrl}/seller`)
      expect(guest.status).toBe(401)
      expect(apiErrorSchema.parse(await guest.json()).code).toBe('UNAUTHENTICATED')

      for (const [role, expectedStatus] of [
        ['user', 403],
        ['seller', 200],
        ['admin', 403],
      ] as const) {
        const sellerResult = await fetch(`${guardUrl}/seller`, {
          headers: { cookie: roleCookies.get(role) ?? '' },
        })
        expect(sellerResult.status).toBe(expectedStatus)
      }

      for (const [role, expectedStatus] of [
        ['user', 403],
        ['seller', 403],
        ['admin', 200],
      ] as const) {
        const adminResult = await fetch(`${guardUrl}/admin`, {
          headers: { cookie: roleCookies.get(role) ?? '' },
        })
        expect(adminResult.status).toBe(expectedStatus)
      }
    } finally {
      await new Promise<void>((resolve) => guardServer.close(() => resolve()))
    }
  })

  test('POST /api/auth/update-user updates name and image without elevating role', async () => {
    const guest = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Guest' }),
    })
    expect(guest.status).toBe(401)

    const created = await register()

    const empty = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: created.cookie },
      body: JSON.stringify({}),
    })
    expect(empty.status).toBe(400)

    const roleEscalation = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: created.cookie },
      body: JSON.stringify({
        name: 'Updated Name',
        role: 'admin',
      }),
    })
    expect(roleEscalation.status).toBe(400)

    const updated = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: created.cookie },
      body: JSON.stringify({
        name: 'Updated Name',
        image: 'https://example.com/avatar.png',
      }),
    })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toEqual({ status: true })

    const afterUpdate = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: created.cookie },
    })
    expect(afterUpdate.status).toBe(200)
    const afterPayload = (await afterUpdate.json()) as {
      user: AuthUserPayload & { name: string; image: string | null }
    }
    expect(afterPayload.user).toMatchObject({
      name: 'Updated Name',
      image: 'https://example.com/avatar.png',
      role: 'user',
    })

    const cleared = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: created.cookie },
      body: JSON.stringify({ image: null }),
    })
    expect(cleared.status).toBe(200)

    const afterClear = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: created.cookie },
    })
    const clearPayload = (await afterClear.json()) as {
      user: AuthUserPayload & { image: string | null }
    }
    expect(clearPayload.user.image).toBeNull()
  })
})
