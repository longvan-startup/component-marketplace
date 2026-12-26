/**
 * Integration tests for release notes: `GET /components/:slug/releases` and
 * `PATCH /admin/components/:slug/releases/:version` (issue #503).
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import {
  apiErrorSchema,
  componentReleaseResponseSchema,
  componentReleasesResponseSchema,
} from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const TEST_EMAILS: string[] = []
const TEST_SLUGS: string[] = []

describeIntegration('component release notes (requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}
  let adminCookie: string
  let userCookie: string
  let pubSlug: string
  let draftSlug: string

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: new URL('../../../../packages/db', import.meta.url).pathname,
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
        BETTER_AUTH_SECRET: 'releases-integration-test-secret-32chars',
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`
    closeServer = () => shutdown({ server, db: dbHandle })

    const admin = await registerVerifiedUser(baseUrl, TEST_EMAILS)
    await dbHandle.db
      .update(schema.users)
      .set({ role: 'admin' })
      .where(inArray(schema.users.email, [admin.email]))
    adminCookie = admin.cookie
    userCookie = (await registerVerifiedUser(baseUrl, TEST_EMAILS)).cookie

    const suffix = crypto.randomUUID().slice(0, 8)
    pubSlug = `rel-pub-${suffix}`
    draftSlug = `rel-draft-${suffix}`
    TEST_SLUGS.push(pubSlug, draftSlug)

    const component = {
      description: 'Release notes test component.',
      category: 'react-component' as const,
      tags: [],
      latestVersion: '1.10.0',
      accessTier: 'free' as const,
    }
    const rows = await dbHandle.db
      .insert(schema.components)
      .values([
        { ...component, slug: pubSlug, name: `Published ${suffix}`, isPublished: true },
        { ...component, slug: draftSlug, name: `Draft ${suffix}`, isPublished: false },
      ])
      .returning({ id: schema.components.id, slug: schema.components.slug })
    const idOf = (slug: string) => rows.find((row) => row.slug === slug)?.id as string
    await dbHandle.db.insert(schema.componentReleases).values([
      { componentId: idOf(pubSlug), version: '1.9.0' },
      { componentId: idOf(pubSlug), version: '1.10.0' },
      { componentId: idOf(pubSlug), version: '1.0.0' },
      { componentId: idOf(draftSlug), version: '1.0.0' },
    ])
  })

  afterAll(async () => {
    await dbHandle.db.delete(schema.components).where(inArray(schema.components.slug, TEST_SLUGS))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, TEST_EMAILS))
    await closeServer()
  })

  const list = async (slug: string) => {
    const res = await fetch(`${baseUrl}/components/${slug}/releases`)
    return { res, body: (await res.json()) as unknown }
  }

  const patch = async (slug: string, version: string, body: unknown, cookie?: string) => {
    const res = await fetch(`${baseUrl}/admin/components/${slug}/releases/${version}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as unknown }
  }

  test('lists releases highest version first, with cache headers', async () => {
    const { res, body } = await list(pubSlug)
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toContain('s-maxage=60')
    const { items } = componentReleasesResponseSchema.parse(body)
    expect(items.map((item) => item.version)).toEqual(['1.10.0', '1.9.0', '1.0.0'])
    expect(items[0]).toMatchObject({ changelog: null, isBreaking: false })
  })

  test('answers 404 for a draft or unknown component', async () => {
    for (const slug of [draftSlug, 'rel-missing-component']) {
      const { res, body } = await list(slug)
      expect(res.status).toBe(404)
      expect(apiErrorSchema.parse(body).code).toBe('NOT_FOUND')
    }
  })

  test('only an admin may edit notes', async () => {
    expect((await patch(pubSlug, '1.9.0', { isBreaking: true })).status).toBe(401)
    expect((await patch(pubSlug, '1.9.0', { isBreaking: true }, userCookie)).status).toBe(403)
  })

  test('updates only the fields that were sent', async () => {
    await patch(pubSlug, '1.9.0', { changelog: 'Renamed the size prop.' }, adminCookie)
    const res = await patch(pubSlug, '1.9.0', { isBreaking: true }, adminCookie)
    expect(res.status).toBe(200)
    expect(componentReleaseResponseSchema.parse(res.body).item).toMatchObject({
      version: '1.9.0',
      changelog: 'Renamed the size prop.',
      isBreaking: true,
    })
  })

  test('lets an admin write notes on a draft', async () => {
    const res = await patch(draftSlug, '1.0.0', { changelog: 'First release.' }, adminCookie)
    expect(res.status).toBe(200)
  })

  test('rejects a bad body and an unknown release', async () => {
    expect((await patch(pubSlug, '1.9.0', {}, adminCookie)).status).toBe(422)
    expect((await patch(pubSlug, '9.9.9', { isBreaking: true }, adminCookie)).status).toBe(404)
    expect((await patch(pubSlug, 'latest', { isBreaking: true }, adminCookie)).status).toBe(404)
  })
})
