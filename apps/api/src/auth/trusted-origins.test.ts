/**
 * Sites in AUTH_TRUSTED_ORIGINS sign in through their own `/api` proxy, so the
 * API sees their Origin on its own host (issue #518). Needs Postgres, like the
 * other auth integration tests. The API runs as its own process because Better
 * Auth skips the origin check when NODE_ENV is `test`.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { eq } from 'drizzle-orm'
import { parseApiEnv } from '../env'
import { createAuth } from './config'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const SITE = 'https://site.example'
const ADMIN_SITE = 'https://admin.example'
const EMAIL = `trusted-${crypto.randomUUID()}@example.test`
const PASSWORD = 'a-long-enough-password'

describeIntegration('AUTH_TRUSTED_ORIGINS (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let api: Bun.Subprocess | undefined

  const post = (path: string, origin: string, body: unknown, cookie = 'luva-locale=vi') =>
    fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin, cookie },
      body: JSON.stringify(body),
    })
  const signIn = (origin: string) =>
    post('/api/auth/sign-in/email', origin, { email: EMAIL, password: PASSWORD })

  beforeAll(async () => {
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: fileURLToPath(new URL('../../../../packages/db', import.meta.url)),
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)

    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    const probe = Bun.serve({ port: 0, fetch: () => new Response() })
    const port = probe.port
    await probe.stop(true)
    baseUrl = `http://127.0.0.1:${port}`
    api = Bun.spawn(['bun', 'src/index.ts'], {
      cwd: fileURLToPath(new URL('../..', import.meta.url)),
      env: {
        PATH: process.env.PATH ?? '',
        // Not `development`, which would fill gaps from a local root .env.
        NODE_ENV: 'production',
        PORT: String(port),
        DATABASE_URL: TEST_DB_URL,
        BETTER_AUTH_SECRET: 'auth-integration-test-secret-long-enough-32',
        BETTER_AUTH_URL: SITE,
        AUTH_TRUSTED_ORIGINS: ADMIN_SITE,
      },
      stdout: 'ignore',
      stderr: 'inherit',
    })
    const ready = () =>
      fetch(`${baseUrl}/health`).then(
        (response) => response.ok,
        () => false,
      )
    for (let attempt = 0; attempt < 100 && !(await ready()); attempt += 1) await Bun.sleep(100)

    const context = await createAuth(
      dbHandle.db,
      parseApiEnv({
        BETTER_AUTH_SECRET: 'auth-integration-test-secret-long-enough-32',
        BETTER_AUTH_URL: SITE,
      }),
    ).$context
    const user = await context.internalAdapter.createUser(
      { name: 'Trusted origin', email: EMAIL, emailVerified: true },
      { method: 'email-password' },
    )
    await context.internalAdapter.linkAccount({
      userId: user.id,
      accountId: user.id,
      providerId: 'credential',
      password: await context.password.hash(PASSWORD),
    })
  }, 30_000)

  afterAll(async () => {
    await dbHandle.db.delete(schema.users).where(eq(schema.users.email, EMAIL))
    await dbHandle.close()
    api?.kill()
    await api?.exited
  })

  test('a listed site signs in with a cookie for its own host, then signs out', async () => {
    const response = await signIn(ADMIN_SITE)
    expect(response.status).toBe(200)
    const cookie = response.headers.get('set-cookie') ?? ''
    expect(cookie).toContain('session_token=')
    expect(cookie).not.toMatch(/domain=/i)

    const signOut = await post('/api/auth/sign-out', ADMIN_SITE, {}, cookie.split(';')[0])
    expect(signOut.status).toBe(200)
  })

  test('a site that is not listed is rejected', async () => {
    const response = await signIn('https://other.example')
    expect(response.status).toBe(403)
    expect(((await response.json()) as { code?: string }).code).toBe('INVALID_ORIGIN')
  })

  test('the list opens no CORS and leaves the CLI verification link on the main site', async () => {
    const health = await fetch(`${baseUrl}/health`, { headers: { origin: ADMIN_SITE } })
    expect(health.headers.get('access-control-allow-origin')).toBeNull()

    const device = await post('/device/code', ADMIN_SITE, {})
    expect(device.status).toBe(200)
    const body = (await device.json()) as { verification_uri: string }
    expect(new URL(body.verification_uri).origin).toBe(SITE)
  })
})
