/**
 * Integration tests for user favorites (`/me/favorites`) and joined community
 * groups (`/community/memberships`) — issue #439 §3.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import {
  apiErrorSchema,
  favoriteMutationResponseSchema,
  favoriteSlugsResponseSchema,
  joinedComponentMutationResponseSchema,
  joinedComponentsResponseSchema,
} from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const AUTH_TEST_SECRET = 'favorites-integration-test-secret-32chars'
const TEST_EMAILS: string[] = []
const TEST_SLUGS: string[] = []

describeIntegration('favorites & community memberships (requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}
  let userACookie: string
  let userBCookie: string
  let pubSlug: string
  let draftSlug: string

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
        CORS_ORIGINS: ['https://web.example.test'],
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    baseUrl = `http://127.0.0.1:${port}`
    closeServer = () => shutdown({ server, db: dbHandle })

    const userA = await registerVerifiedUser(baseUrl, TEST_EMAILS)
    const userB = await registerVerifiedUser(baseUrl, TEST_EMAILS)
    userACookie = userA.cookie
    userBCookie = userB.cookie

    const suffix = crypto.randomUUID().slice(0, 8)
    pubSlug = `fav-pub-${suffix}`
    draftSlug = `fav-draft-${suffix}`
    TEST_SLUGS.push(pubSlug, draftSlug)

    await dbHandle.db.insert(schema.components).values([
      {
        slug: pubSlug,
        name: `Published ${suffix}`,
        description: 'Published component for favorites/memberships test.',
        category: 'react-component',
        tags: [],
        latestVersion: '1.0.0',
        isPublished: true,
        accessTier: 'free',
      },
      {
        slug: draftSlug,
        name: `Draft ${suffix}`,
        description: 'Draft component must not be favoritable.',
        category: 'react-component',
        tags: [],
        latestVersion: '0.1.0',
        isPublished: false,
        accessTier: 'free',
      },
    ])
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    await dbHandle.db.delete(schema.components).where(inArray(schema.components.slug, TEST_SLUGS))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, TEST_EMAILS))
    await closeServer()
  })

  const reqJson = async (method: string, path: string, cookie?: string) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: cookie ? { cookie } : undefined,
    })
    return { status: res.status, body: await res.json(), headers: res.headers }
  }

  test('CORS preflight allows PUT for configured origin', async () => {
    const res = await fetch(`${baseUrl}/me/favorites/${pubSlug}`, {
      method: 'OPTIONS',
      headers: {
        origin: 'https://web.example.test',
        'access-control-request-method': 'PUT',
      },
    })
    expect(res.status).toBe(204)
    expect(res.headers.get('access-control-allow-methods')).toContain('PUT')
  })

  test('guest requests return 401 UNAUTHENTICATED', async () => {
    for (const [method, path] of [
      ['GET', '/me/favorites'],
      ['PUT', `/me/favorites/${pubSlug}`],
      ['DELETE', `/me/favorites/${pubSlug}`],
      ['GET', '/community/memberships'],
      ['PUT', `/community/memberships/${pubSlug}`],
      ['DELETE', `/community/memberships/${pubSlug}`],
    ] as const) {
      const res = await reqJson(method, path)
      expect(res.status).toBe(401)
      expect(apiErrorSchema.parse(res.body).code).toBe('UNAUTHENTICATED')
    }
  })

  test('favorites PUT/GET/DELETE are idempotent, reject drafts, and isolate users', async () => {
    const badSlug = await reqJson('PUT', '/me/favorites/Invalid_Slug', userACookie)
    expect(badSlug.status).toBe(404)

    const draftRes = await reqJson('PUT', `/me/favorites/${draftSlug}`, userACookie)
    expect(draftRes.status).toBe(404)

    const put1 = await reqJson('PUT', `/me/favorites/${pubSlug}`, userACookie)
    expect(put1.status).toBe(200)
    expect(favoriteMutationResponseSchema.parse(put1.body)).toEqual({
      slug: pubSlug,
      favorited: true,
    })

    const put2 = await reqJson('PUT', `/me/favorites/${pubSlug}`, userACookie)
    expect(put2.status).toBe(200)

    const listA = await reqJson('GET', '/me/favorites', userACookie)
    expect(listA.status).toBe(200)
    expect(favoriteSlugsResponseSchema.parse(listA.body).slugs).toEqual([pubSlug])

    const listB = await reqJson('GET', '/me/favorites', userBCookie)
    expect(listB.status).toBe(200)
    expect(favoriteSlugsResponseSchema.parse(listB.body).slugs).toEqual([])

    const del1 = await reqJson('DELETE', `/me/favorites/${pubSlug}`, userACookie)
    expect(del1.status).toBe(200)
    expect(favoriteMutationResponseSchema.parse(del1.body)).toEqual({
      slug: pubSlug,
      favorited: false,
    })

    const del2 = await reqJson('DELETE', `/me/favorites/${pubSlug}`, userACookie)
    expect(del2.status).toBe(200)

    const listAfter = await reqJson('GET', '/me/favorites', userACookie)
    expect(favoriteSlugsResponseSchema.parse(listAfter.body).slugs).toEqual([])
  })

  test('community memberships PUT/GET/DELETE are idempotent, reject drafts, and isolate users', async () => {
    const draftRes = await reqJson('PUT', `/community/memberships/${draftSlug}`, userACookie)
    expect(draftRes.status).toBe(404)

    const put1 = await reqJson('PUT', `/community/memberships/${pubSlug}`, userACookie)
    expect(put1.status).toBe(200)
    expect(joinedComponentMutationResponseSchema.parse(put1.body)).toEqual({
      slug: pubSlug,
      joined: true,
    })

    const put2 = await reqJson('PUT', `/community/memberships/${pubSlug}`, userACookie)
    expect(put2.status).toBe(200)

    const listA = await reqJson('GET', '/community/memberships', userACookie)
    expect(listA.status).toBe(200)
    expect(joinedComponentsResponseSchema.parse(listA.body).slugs).toEqual([pubSlug])

    const listB = await reqJson('GET', '/community/memberships', userBCookie)
    expect(listB.status).toBe(200)
    expect(joinedComponentsResponseSchema.parse(listB.body).slugs).toEqual([])

    const del = await reqJson('DELETE', `/community/memberships/${pubSlug}`, userACookie)
    expect(del.status).toBe(200)
    expect(joinedComponentMutationResponseSchema.parse(del.body)).toEqual({
      slug: pubSlug,
      joined: false,
    })

    const listAfter = await reqJson('GET', '/community/memberships', userACookie)
    expect(joinedComponentsResponseSchema.parse(listAfter.body).slugs).toEqual([])
  })
})
