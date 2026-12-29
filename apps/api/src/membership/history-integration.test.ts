/**
 * `GET /me/membership/history` against a real Postgres (#505). Runs when
 * `TEST_DATABASE_URL` is set, as in CI.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { membershipHistoryResponseSchema } from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import { registerVerifiedUser } from '../auth/test-helpers'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

describeIntegration('GET /me/membership/history (#505)', () => {
  if (!TEST_DB_URL) return

  const emails: string[] = []
  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}

  async function history(cookie: string) {
    const res = await fetch(`${baseUrl}/me/membership/history`, { headers: { cookie } })
    expect(res.status).toBe(200)
    const text = await res.text()
    expect(text).not.toContain('providerRef')
    expect(text).not.toContain('secret-ref')
    return membershipHistoryResponseSchema.parse(JSON.parse(text)).items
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
        BETTER_AUTH_SECRET: 'membership-history-test-secret-32-chars',
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      }),
      db: dbHandle,
    })
    const server = app.listen(0)
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`
    closeServer = () => shutdown({ server, db: dbHandle })
  })

  afterAll(async () => {
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, emails))
    await closeServer()
  })

  test('refuses a guest', async () => {
    const res = await fetch(`${baseUrl}/me/membership/history`)
    expect(res.status).toBe(401)
  })

  test('lists only the periods of the caller, newest first, without payment data', async () => {
    const owner = await registerVerifiedUser(baseUrl, emails)
    const other = await registerVerifiedUser(baseUrl, emails)
    expect(await history(owner.cookie)).toEqual([])

    const day = 24 * 60 * 60 * 1000
    const past = new Date(Date.now() - 60 * day)
    const recent = new Date(Date.now() - day)
    await dbHandle.db.insert(schema.subscriptions).values([
      {
        userId: owner.payload.user.id,
        billingInterval: 'month',
        status: 'expired',
        createdAt: past,
        currentPeriodEnd: new Date(past.getTime() + 30 * day),
        providerRef: `secret-ref-${crypto.randomUUID()}`,
      },
      {
        userId: owner.payload.user.id,
        billingInterval: 'year',
        status: 'active',
        createdAt: recent,
        currentPeriodEnd: new Date(recent.getTime() + 365 * day),
        providerRef: `secret-ref-${crypto.randomUUID()}`,
      },
    ])

    const items = await history(owner.cookie)
    expect(items.map((item) => [item.interval, item.status])).toEqual([
      ['year', 'active'],
      ['month', 'expired'],
    ])
    expect(items[1]?.currentPeriodStart).toBe(past.toISOString())
    expect(await history(other.cookie)).toEqual([])
  })

  test('reports a period that ran out as expired before the table says so', async () => {
    const owner = await registerVerifiedUser(baseUrl, emails)
    await dbHandle.db.insert(schema.subscriptions).values({
      userId: owner.payload.user.id,
      billingInterval: 'month',
      status: 'canceled',
      currentPeriodEnd: new Date(Date.now() - 1000),
    })
    expect((await history(owner.cookie)).map((item) => item.status)).toEqual(['expired'])
  })
})
