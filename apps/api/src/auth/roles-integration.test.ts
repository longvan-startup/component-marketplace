/**
 * What each role may do through the real API (#559). Runs when
 * `TEST_DATABASE_URL` is set, as in CI.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import type { UserRole } from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'
import { registerVerifiedUser } from './test-helpers'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const PRO_SLUG = 'role-permission-pro-fixture'

describeIntegration('role permissions through the API (#559)', () => {
  if (!TEST_DB_URL) return

  const emails: string[] = []
  const cookies = {} as Record<UserRole, string>
  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}

  const call = (role: UserRole, path: string, init: RequestInit = {}) =>
    fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { cookie: cookies[role], 'content-type': 'application/json' },
    })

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
        CORS_ORIGINS: undefined,
        BETTER_AUTH_SECRET: 'role-permission-test-secret-32-chars',
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`
    closeServer = () => shutdown({ server, db: dbHandle })

    await dbHandle.db.delete(schema.components).where(eq(schema.components.slug, PRO_SLUG))
    await dbHandle.db.insert(schema.components).values({
      slug: PRO_SLUG,
      name: 'Role permission fixture',
      description: 'A Pro component without a release, to test who gets past the Pro check.',
      category: 'react-component',
      tags: [],
      accessTier: 'pro',
      latestVersion: '1.0.0',
      isPublished: true,
    })

    for (const role of ['user', 'admin', 'super_admin'] as const) {
      const account = await registerVerifiedUser(baseUrl, emails)
      await dbHandle.db
        .update(schema.users)
        .set({ role })
        .where(eq(schema.users.id, account.payload.user.id))
      cookies[role] = account.cookie
    }
  })

  afterAll(async () => {
    await dbHandle.db.delete(schema.components).where(eq(schema.components.slug, PRO_SLUG))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, emails))
    await closeServer()
  })

  test('the session carries the new role', async () => {
    const res = await call('super_admin', '/api/auth/get-session')
    expect(((await res.json()) as { user: { role: string } }).user.role).toBe('super_admin')
  })

  test('admin routes: admin and super_admin only', async () => {
    expect((await call('user', '/admin/users')).status).toBe(403)
    expect((await call('admin', '/admin/users')).status).toBe(200)
    expect((await call('super_admin', '/admin/users')).status).toBe(200)
  })

  test('Pro source without a membership: admin and super_admin only', async () => {
    expect((await call('user', `/registry/${PRO_SLUG}`)).status).toBe(403)
    // Past the Pro check, the fixture has no release.
    expect((await call('admin', `/registry/${PRO_SLUG}`)).status).toBe(404)
    expect((await call('super_admin', `/registry/${PRO_SLUG}`)).status).toBe(404)
  })

  test('announcements: only moderators may post', async () => {
    const post = (role: UserRole) =>
      call(role, '/community/threads', {
        method: 'POST',
        body: JSON.stringify({
          title: `Role permission check by ${role}`,
          body: 'Posting to the announcements category in a test.',
          categorySlug: 'announcements',
          type: 'announcement',
        }),
      })
    expect((await post('user')).status).toBe(403)
    const posted = await post('super_admin')
    expect(posted.status).toBe(201)
    const { thread } = (await posted.json()) as { thread: { id: string } }
    expect(
      (await call('admin', `/community/threads/${thread.id}`, { method: 'DELETE' })).status,
    ).toBe(204)
    await dbHandle.db.delete(schema.forumThreads).where(eq(schema.forumThreads.id, thread.id))
  })
})
