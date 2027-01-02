/**
 * Super admin routes against a real database (#559). Runs when
 * `TEST_DATABASE_URL` is set, as in CI.
 */

import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import type { AdminAuditEntryDto, UserRole } from '@marketplace/shared'
import { eq, inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'
import { grantFirstSuperAdmin } from './grant-super-admin'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

type Account = { id: string; email: string; cookie: string }

describeIntegration('super admin routes (#559)', () => {
  if (!TEST_DB_URL) return

  const emails: string[] = []
  const people = {} as Record<'boss' | 'second' | 'admin' | 'user', Account>
  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}

  const send = (as: Account, method: string, path: string, body?: unknown) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: { cookie: as.cookie, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const setRole = (as: Account, target: Account, role: UserRole) =>
    send(as, 'PATCH', `/admin/users/${target.id}/role`, { role, reason: 'role test' })
  const roleOf = async (account: Account) =>
    (await dbHandle.db.select().from(schema.users).where(eq(schema.users.id, account.id)))[0]?.role
  const force = (account: Account, role: UserRole) =>
    dbHandle.db.update(schema.users).set({ role }).where(eq(schema.users.id, account.id))
  const log = async (target: Account) => {
    const res = await send(people.boss, 'GET', `/admin/audit-log?userId=${target.id}`)
    return (await res.json()) as { items: AdminAuditEntryDto[]; total: number }
  }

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
        BETTER_AUTH_SECRET: 'super-admin-test-secret-32-characters',
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`
    closeServer = () => shutdown({ server, db: dbHandle })

    for (const key of ['boss', 'second', 'admin', 'user'] as const) {
      const account = await registerVerifiedUser(baseUrl, emails)
      const { id, email } = account.payload.user as { id: string; email: string }
      people[key] = { id, email, cookie: account.cookie }
    }
  })

  beforeEach(async () => {
    await force(people.boss, 'super_admin')
    await force(people.second, 'super_admin')
    await force(people.admin, 'admin')
    await force(people.user, 'user')
  })

  afterAll(async () => {
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, emails))
    await closeServer()
  })

  test('admin and user are refused on every super admin route', async () => {
    const id = people.user.id
    for (const as of [people.admin, people.user]) {
      const calls = [
        setRole(as, people.user, 'admin'),
        send(as, 'POST', `/admin/users/${id}/pro`, { interval: 'month', reason: 'nope' }),
        send(as, 'POST', `/admin/users/${id}/pro/revoke`, { reason: 'nope' }),
        send(as, 'GET', '/admin/audit-log'),
      ]
      for (const res of await Promise.all(calls)) expect(res.status).toBe(403)
    }
  })

  test('a personal access token of a super admin cannot reach them', async () => {
    const created = await send(people.boss, 'POST', '/me/tokens', { name: 'role test' })
    const { token } = (await created.json()) as { token: string }
    const res = await fetch(`${baseUrl}/admin/audit-log`, {
      headers: { authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(401)
  })

  test('a new role counts on the next request and is logged once', async () => {
    expect((await send(people.user, 'GET', '/admin/users')).status).toBe(403)
    expect((await setRole(people.boss, people.user, 'admin')).status).toBe(200)
    expect((await setRole(people.boss, people.user, 'admin')).status).toBe(200)
    expect((await send(people.user, 'GET', '/admin/users')).status).toBe(200)
    const { items, total } = await log(people.user)
    expect(total).toBe(1)
    expect(items[0]).toMatchObject({
      action: 'role_changed',
      from: 'user',
      to: 'admin',
      reason: 'role test',
      actor: { id: people.boss.id },
      target: { id: people.user.id },
    })
  })

  test('nobody changes their own role', async () => {
    expect((await setRole(people.boss, people.boss, 'user')).status).toBe(409)
    expect(await roleOf(people.boss)).toBe('super_admin')
  })

  test('two super admins demoting each other at once leave one', async () => {
    for (let round = 0; round < 5; round += 1) {
      await force(people.boss, 'super_admin')
      await force(people.second, 'super_admin')
      const results = await Promise.all([
        setRole(people.boss, people.second, 'user'),
        setRole(people.second, people.boss, 'user'),
      ])
      expect(results.map((res) => res.status).sort()).toEqual([200, 403])
      const roles = [await roleOf(people.boss), await roleOf(people.second)]
      expect(roles.sort()).toEqual(['super_admin', 'user'])
    }
  })

  test('Pro given by hand shows at once and can be taken back', async () => {
    const path = `/admin/users/${people.user.id}/pro`
    const plan = async () =>
      (await (await send(people.user, 'GET', '/me/membership')).json()) as Record<string, string>
    expect((await plan()).plan).toBe('free')

    const body = { interval: 'month', reason: 'gift' }
    expect((await send(people.boss, 'POST', path, body)).status).toBe(201)
    expect(await plan()).toMatchObject({ plan: 'pro', provider: 'manual' })
    expect((await send(people.boss, 'POST', path, body)).status).toBe(409)

    const revoke = () => send(people.boss, 'POST', `${path}/revoke`, { reason: 'end of gift' })
    expect((await revoke()).status).toBe(204)
    expect((await plan()).plan).toBe('free')
    expect((await revoke()).status).toBe(409)
    expect((await log(people.user)).items.map((item) => item.action).slice(0, 2)).toEqual([
      'pro_revoked',
      'pro_granted',
    ])
  })

  test('a plan the user bought is never taken back', async () => {
    await dbHandle.db.insert(schema.subscriptions).values({
      userId: people.second.id,
      billingInterval: 'month',
      currentPeriodEnd: new Date(Date.now() + 86_400_000),
      provider: 'mock',
      providerRef: crypto.randomUUID(),
    })
    const res = await send(people.boss, 'POST', `/admin/users/${people.second.id}/pro/revoke`, {
      reason: 'should fail',
    })
    expect(res.status).toBe(409)
  })

  test('bad input and unknown users', async () => {
    const path = `/admin/users/${people.user.id}/role`
    expect((await send(people.boss, 'PATCH', path, { role: 'admin' })).status).toBe(422)
    const unknown = { ...people.user, id: crypto.randomUUID() }
    expect((await setRole(people.boss, unknown, 'admin')).status).toBe(404)
  })

  test('the first super admin is granted once, to a verified account', async () => {
    expect(await grantFirstSuperAdmin(dbHandle, people.user.email)).toBe('super-admin-exists')
    await dbHandle.db
      .update(schema.users)
      .set({ role: 'user' })
      .where(eq(schema.users.role, 'super_admin'))
    expect(await grantFirstSuperAdmin(dbHandle, 'nobody@example.com')).toBe('no-verified-account')
    expect(await grantFirstSuperAdmin(dbHandle, people.user.email.toUpperCase())).toBe('granted')
    expect(await roleOf(people.user)).toBe('super_admin')
  })
})
