/**
 * Integration tests cho password flows (#92, #168) — Postgres THẬT.
 * Pattern tái dùng y hệt `catalog/integration.test.ts`: migration thật +
 * HTTP thật qua `app.listen(0)`, `describe.skip` khi không có
 * `TEST_DATABASE_URL`.
 *
 * Không mock `sendResetPassword` — nó chỉ `console.log` ra dev transport
 * (xem `auth/config.ts`), nên test đọc token trực tiếp từ bảng
 * `verifications` (identifier `reset-password:<token>`) thay vì bắt log.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { apiErrorSchema } from '@marketplace/shared'
import { eq, inArray, like } from 'drizzle-orm'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'
import { registerVerifiedUser } from './test-helpers'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const AUTH_TEST_SECRET = 'auth-integration-test-secret-long-enough-32'
const AUTH_TEST_EMAILS: string[] = []
// Fixed to match BETTER_AUTH_URL below (trustedOrigins), not the ephemeral
// test port — the callback is never actually fetched, only redirected to.
const CALLBACK_URL = 'http://127.0.0.1:4000/reset-password'

describeIntegration('forgot/reset password (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return // safety for non-bun runners

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let closeServer: () => Promise<void> = async () => {}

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
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    // Belt-and-suspenders: a test that fails before consuming its token
    // would otherwise leave a stray verification row behind.
    await dbHandle.db
      .delete(schema.verifications)
      .where(like(schema.verifications.identifier, 'reset-password:%'))
    await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, AUTH_TEST_EMAILS))
    await closeServer()
  })

  // Signs up, follows the dev-transport verification link, then signs in —
  // required since `requireEmailVerification: true` (issue #92 slice 2)
  // means sign-up alone no longer returns a session.
  const register = async () => {
    const created = await registerVerifiedUser(baseUrl, AUTH_TEST_EMAILS)
    return { ...created, userId: created.payload.user.id }
  }

  const signIn = async (email: string, password: string) => {
    const response = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const cookie = response.headers.get('set-cookie')?.split(';', 1)[0]
    if (!response.ok || !cookie) throw new Error(`Sign-in failed (${response.status})`)
    return cookie
  }

  const requestReset = (email: string) =>
    fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, redirectTo: CALLBACK_URL }),
    })

  /** Dev transport never sends real email — read the token straight from
   * the `verifications` table the way `sendResetPassword`'s `url` arg would
   * have carried it. */
  const findResetToken = async (userId: string): Promise<string> => {
    const rows = await dbHandle.db.query.verifications.findMany({
      where: eq(schema.verifications.value, userId),
    })
    const row = rows.find((r) => r.identifier.startsWith('reset-password:'))
    if (!row) throw new Error('No reset-password verification row found')
    return row.identifier.replace('reset-password:', '')
  }

  test('request-password-reset: always {status:true}, even for an unknown email (no leak)', async () => {
    const known = await register()
    const knownRes = await requestReset(known.email)
    expect(knownRes.status).toBe(200)
    const knownBody = (await knownRes.json()) as { status: boolean }
    expect(knownBody.status).toBe(true)

    const unknownRes = await requestReset(`nobody-${crypto.randomUUID()}@test.local`)
    expect(unknownRes.status).toBe(200)
    const unknownBody = (await unknownRes.json()) as { status: boolean }
    expect(unknownBody).toEqual(knownBody) // identical shape for both cases
  })

  test('reset-password/:token GET callback redirects with ?token= on valid token, ?error=INVALID_TOKEN otherwise', async () => {
    const user = await register()
    await requestReset(user.email)
    const token = await findResetToken(user.userId)

    const valid = await fetch(
      `${baseUrl}/api/auth/reset-password/${token}?callbackURL=${encodeURIComponent(CALLBACK_URL)}`,
      { redirect: 'manual' },
    )
    expect(valid.status).toBe(302)
    expect(valid.headers.get('location')).toContain(`${CALLBACK_URL}?token=`)

    const invalid = await fetch(
      `${baseUrl}/api/auth/reset-password/bogus-token?callbackURL=${encodeURIComponent(CALLBACK_URL)}`,
      { redirect: 'manual' },
    )
    expect(invalid.status).toBe(302)
    expect(invalid.headers.get('location')).toBe(`${CALLBACK_URL}?error=INVALID_TOKEN`)
  })

  test('reset-password POST: sets new password, revokes every other session, old password stops working', async () => {
    const user = await register()
    const secondSessionCookie = await signIn(user.email, user.password)

    await requestReset(user.email)
    const token = await findResetToken(user.userId)

    const newPassword = 'a-brand-new-correct-horse'
    const reset = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    })
    expect(reset.status).toBe(200)
    expect(await reset.json()).toEqual({ status: true })

    // Both the signup session AND the second sign-in session are revoked.
    for (const cookie of [user.cookie, secondSessionCookie]) {
      const session = await fetch(`${baseUrl}/api/auth/get-session`, { headers: { cookie } })
      expect(await session.json()).toBeNull()
    }

    const oldPasswordSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: user.password }),
    })
    expect(oldPasswordSignIn.status).toBe(401)

    const newPasswordSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: newPassword }),
    })
    expect(newPasswordSignIn.status).toBe(200)
  })

  test('change-password: keeps the current session, revokes other sessions, and replaces the password', async () => {
    const user = await register()
    const otherSessionCookie = await signIn(user.email, user.password)
    const newPassword = 'changed-password-from-security-page'

    const change = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: user.cookie,
      },
      body: JSON.stringify({
        currentPassword: user.password,
        newPassword,
        revokeOtherSessions: true,
      }),
    })
    expect(change.status).toBe(200)
    const changeBody = (await change.json()) as {
      token: string | null
      user: { id: string; email: string }
    }
    expect(changeBody.user).toMatchObject({ id: user.userId, email: user.email })
    expect(typeof changeBody.token).toBe('string')
    const currentCookie = change.headers.get('set-cookie')?.split(';', 1)[0]
    expect(currentCookie).toBeTruthy()

    const currentSession = await fetch(`${baseUrl}/api/auth/get-session`, {
      headers: { cookie: currentCookie as string },
    })
    expect(((await currentSession.json()) as { user: { email: string } }).user.email).toBe(
      user.email,
    )

    for (const cookie of [user.cookie, otherSessionCookie]) {
      const revokedSession = await fetch(`${baseUrl}/api/auth/get-session`, {
        headers: { cookie },
      })
      expect(await revokedSession.json()).toBeNull()
    }

    const oldPasswordSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: user.password }),
    })
    expect(oldPasswordSignIn.status).toBe(401)

    const newPasswordSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: newPassword }),
    })
    expect(newPasswordSignIn.status).toBe(200)
  })

  test('change-password: rejects a wrong current password without changing sessions or credentials', async () => {
    const user = await register()
    const otherSessionCookie = await signIn(user.email, user.password)

    const change = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: user.cookie,
      },
      body: JSON.stringify({
        currentPassword: 'incorrect-current-password',
        newPassword: 'another-valid-password',
        revokeOtherSessions: true,
      }),
    })
    expect(change.status).toBe(400)
    expect(await change.json()).toMatchObject({ code: 'INVALID_PASSWORD' })

    for (const cookie of [user.cookie, otherSessionCookie]) {
      const session = await fetch(`${baseUrl}/api/auth/get-session`, { headers: { cookie } })
      expect(((await session.json()) as { user: { email: string } }).user.email).toBe(user.email)
    }

    const originalPasswordSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: user.password }),
    })
    expect(originalPasswordSignIn.status).toBe(200)
  })

  test('change-password: enforces the 8–128 character password bounds', async () => {
    const user = await register()

    for (const newPassword of ['x'.repeat(7), 'x'.repeat(129)]) {
      const change = await fetch(`${baseUrl}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          cookie: user.cookie,
        },
        body: JSON.stringify({
          currentPassword: user.password,
          newPassword,
          revokeOtherSessions: true,
        }),
      })
      expect(change.status).toBe(400)
    }
  })

  test('revoke-sessions: invalidates every session and sign-out clears the stale current cookie', async () => {
    const user = await register()
    const otherSessionCookie = await signIn(user.email, user.password)

    const revoke = await fetch(`${baseUrl}/api/auth/revoke-sessions`, {
      method: 'POST',
      headers: { cookie: user.cookie },
    })
    expect(revoke.status).toBe(200)
    expect(await revoke.json()).toEqual({ status: true })

    for (const cookie of [user.cookie, otherSessionCookie]) {
      const session = await fetch(`${baseUrl}/api/auth/get-session`, { headers: { cookie } })
      expect(await session.json()).toBeNull()
    }

    const clearCookie = await fetch(`${baseUrl}/api/auth/sign-out`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: user.cookie,
      },
      body: JSON.stringify({}),
    })
    expect(clearCookie.status).toBe(200)
    expect(await clearCookie.json()).toMatchObject({ success: true })
    expect(clearCookie.headers.get('set-cookie')).toContain('Max-Age=0')
  })

  test('reset-password POST: reusing a consumed token FAILS', async () => {
    const user = await register()
    await requestReset(user.email)
    const token = await findResetToken(user.userId)

    const first = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, newPassword: 'first-new-password-123' }),
    })
    expect(first.status).toBe(200)

    const second = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, newPassword: 'second-new-password-456' }),
    })
    expect(second.status).toBe(400)
    const body = await second.json()
    expect(apiErrorSchema.safeParse(body).success).toBe(false) // Better Auth's own shape, unwrapped
  })

  test('reset-password POST: password shorter than 8 chars FAILS (Better Auth minPasswordLength)', async () => {
    const user = await register()
    await requestReset(user.email)
    const token = await findResetToken(user.userId)

    const tooShort = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, newPassword: 'short' }),
    })
    expect(tooShort.status).toBe(400)
  })

  test('reset-password POST: unknown token FAILS without touching any user', async () => {
    const response = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: 'never-issued-token', newPassword: 'longenoughpassword' }),
    })
    expect(response.status).toBe(400)
  })
})
