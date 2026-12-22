import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { apiErrorSchema } from '@marketplace/shared'
import { inArray } from 'drizzle-orm'
import { parseApiEnv } from '../env'
import { createServer } from '../index'
import { redactSecrets } from '../log-redact'
import {
  buildDevicePatName,
  buildVerificationUris,
  DEVICE_GRANT_TYPE,
  DEVICE_PAT_EXPIRES_IN_DAYS,
  deviceCodeRequestSchema,
  deviceTokenRequestSchema,
  deviceVerifyDecisionRequestSchema,
  formatUserCode,
  generateDeviceCode,
  generateUserCode,
  hashDeviceCode,
  normalizeUserCode,
  USER_CODE_ALPHABET,
  USER_CODE_LENGTH,
} from './device'
import { authenticatePersonalAccessToken } from './pat'
import { captureConsoleLogs, registerVerifiedUser } from './test-helpers'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip
const AUTH_TEST_SECRET = 'device-flow-integration-test-secret-32'

describe('device flow helpers', () => {
  test('generates unambiguous 8-char user codes and formats as XXXX-XXXX', () => {
    for (let i = 0; i < 30; i += 1) {
      const code = generateUserCode()
      expect(code).toHaveLength(USER_CODE_LENGTH)
      for (const ch of code) {
        expect(USER_CODE_ALPHABET).toContain(ch)
      }
      expect(formatUserCode(code)).toMatch(
        /^[BCDFGHJKLMNPQRSTVWXYZ23456789]{4}-[BCDFGHJKLMNPQRSTVWXYZ23456789]{4}$/,
      )
    }
  })

  test('normalizes lowercase, spaces, and hyphens while rejecting invalid or ambiguous chars', () => {
    expect(normalizeUserCode('bcdf-ghjk')).toBe('BCDFGHJK')
    expect(normalizeUserCode('  bcdf ghjk  ')).toBe('BCDFGHJK')
    expect(normalizeUserCode('BCDFGHJK')).toBe('BCDFGHJK')
    expect(normalizeUserCode('BCDF-0000')).toBeNull()
    expect(normalizeUserCode('BCDF-OOOO')).toBeNull()
    expect(normalizeUserCode('BCDF-IIII')).toBeNull()
    expect(normalizeUserCode('BCDF-1111')).toBeNull()
    expect(normalizeUserCode('BCDF-AAAA')).toBeNull()
    expect(normalizeUserCode('BCDF-EEEE')).toBeNull()
    expect(normalizeUserCode('BCDF-UUUU')).toBeNull()
    expect(normalizeUserCode('BCDF-GHJ')).toBeNull()
    expect(normalizeUserCode('BCDF-GHJK-2')).toBeNull()
  })

  test('generates 256-bit hex device codes and hashes deterministically with SHA-256', () => {
    const first = generateDeviceCode()
    const second = generateDeviceCode()
    expect(first).toMatch(/^[0-9a-f]{64}$/)
    expect(second).toMatch(/^[0-9a-f]{64}$/)
    expect(first).not.toBe(second)
    expect(hashDeviceCode(first)).toMatch(/^[0-9a-f]{64}$/)
    expect(hashDeviceCode(first)).toBe(hashDeviceCode(first))
    expect(hashDeviceCode(first)).not.toBe(hashDeviceCode(second))
  })

  test('builds PAT names capped to 100 chars and verification URIs', () => {
    expect(buildDevicePatName('')).toBe('CLI – luva-cli')
    expect(buildDevicePatName('MacBook Pro')).toBe('CLI – MacBook Pro')
    expect(buildDevicePatName('x'.repeat(120))).toHaveLength(100)

    expect(buildVerificationUris('https://luva-ui.dev/api/auth', 'BCDF-GHJK')).toEqual({
      verificationUri: 'https://luva-ui.dev/device',
      verificationUriComplete: 'https://luva-ui.dev/device?user_code=BCDF-GHJK',
    })
  })

  test('validates device flow request schemas', () => {
    expect(deviceCodeRequestSchema.parse({ client_name: '  luva-cli  ' })).toEqual({
      client_name: 'luva-cli',
    })
    expect(() => deviceCodeRequestSchema.parse({ client_name: '   ' })).toThrow()

    expect(
      deviceVerifyDecisionRequestSchema.parse({ user_code: 'bcdf-ghjk', decision: 'approve' }),
    ).toEqual({ user_code: 'bcdf-ghjk', decision: 'approve' })
    expect(() =>
      deviceVerifyDecisionRequestSchema.parse({ user_code: 'bcdf-ghjk', decision: 'allow' }),
    ).toThrow()

    expect(deviceTokenRequestSchema.parse({ device_code: 'abc' }).device_code).toBe('abc')
    expect(
      deviceTokenRequestSchema.parse({ device_code: 'abc', grant_type: DEVICE_GRANT_TYPE })
        .grant_type,
    ).toBe(DEVICE_GRANT_TYPE)
    expect(() =>
      deviceTokenRequestSchema.parse({ device_code: 'abc', grant_type: 'authorization_code' }),
    ).toThrow()
  })

  test('redacts device_code, user_code, and access_token from log strings', () => {
    const sample =
      'device_code=deadbeef&user_code=BCDF-GHJK {"access_token":"cmp_pat_123456","device_code":"secret"}'
    const redacted = redactSecrets(sample)
    expect(redacted).not.toContain('deadbeef')
    expect(redacted).not.toContain('BCDF-GHJK')
    expect(redacted).not.toContain('cmp_pat_123456')
    expect(redacted).not.toContain('secret')
  })
})

describeIntegration(
  'device authorization flow endpoints (integration, requires TEST_DATABASE_URL)',
  () => {
    if (!TEST_DB_URL) return

    let dbHandle: DatabaseHandle
    let baseUrl: string
    let userCookie: string
    const createdEmails: string[] = []
    let currentTime = new Date('2026-12-21T09:00:00.000Z')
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
      const env = parseApiEnv({
        NODE_ENV: 'test',
        DATABASE_URL: TEST_DB_URL,
        BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
        BETTER_AUTH_URL: 'http://127.0.0.1:4000',
        CORS_ORIGINS: 'https://luva-ui.dev',
      })

      const app = createServer({
        env,
        db: dbHandle,
        now: () => currentTime,
        rateLimit: {
          rules: {
            deviceCode: { bucket: 'device-code', windowMs: 60_000, maxRequests: 200 },
            deviceVerify: { bucket: 'device-verify-ip', windowMs: 60_000, maxRequests: 200 },
            deviceToken: { bucket: 'device-token', windowMs: 60_000, maxRequests: 200 },
            default: { bucket: 'default', windowMs: 60_000, maxRequests: 200 },
          },
        },
      })
      const server = app.listen(0)
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        throw new Error('Failed to bind ephemeral port')
      }
      baseUrl = `http://127.0.0.1:${address.port}`
      closeServer = () =>
        new Promise<void>((resolve) => {
          server.close(() => resolve())
        })

      const registered = await registerVerifiedUser(baseUrl, createdEmails)
      userCookie = registered.cookie
    })

    afterAll(async () => {
      await closeServer()
      if (createdEmails.length > 0) {
        await dbHandle.db.delete(schema.users).where(inArray(schema.users.email, createdEmails))
      }
      await dbHandle.close()
    })

    test('happy path (JSON + form-encoded), single-use exchange, and PAT integration', async () => {
      currentTime = new Date('2026-12-21T09:00:00.000Z')

      const startRes = await fetch(`${baseUrl}/device/code`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ client_name: 'Dev Laptop' }),
      })
      expect(startRes.status).toBe(200)
      expect(startRes.headers.get('cache-control')).toBe('no-store')
      expect(startRes.headers.get('pragma')).toBe('no-cache')
      const start = (await startRes.json()) as {
        device_code: string
        user_code: string
        verification_uri: string
        verification_uri_complete: string
        expires_in: number
        interval: number
      }
      expect(start.device_code).toMatch(/^[0-9a-f]{64}$/)
      expect(start.user_code).toMatch(
        /^[BCDFGHJKLMNPQRSTVWXYZ23456789]{4}-[BCDFGHJKLMNPQRSTVWXYZ23456789]{4}$/,
      )
      expect(start.verification_uri).toBe('https://luva-ui.dev/device')
      expect(start.expires_in).toBe(600)
      expect(start.interval).toBe(5)

      // Initial poll -> authorization_pending
      const pendingRes = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(pendingRes.status).toBe(400)
      expect(pendingRes.headers.get('cache-control')).toBe('no-store')
      expect(pendingRes.headers.get('pragma')).toBe('no-cache')
      const pendingBody = (await pendingRes.json()) as { error: string; code: string }
      expect(pendingBody.error).toBe('authorization_pending')
      expect(apiErrorSchema.parse(pendingBody).code).toBe('AUTHORIZATION_PENDING')

      // Lookup requires auth
      expect(
        (await fetch(`${baseUrl}/device/verify?user_code=${encodeURIComponent(start.user_code)}`))
          .status,
      ).toBe(401)

      const lookupRes = await fetch(
        `${baseUrl}/device/verify?user_code=${encodeURIComponent(start.user_code.toLowerCase().replace('-', ''))}`,
        { headers: { cookie: userCookie } },
      )
      expect(lookupRes.status).toBe(200)
      expect(lookupRes.headers.get('cache-control')).toBe('no-store')
      expect(lookupRes.headers.get('pragma')).toBe('no-cache')
      const lookup = (await lookupRes.json()) as {
        client_name: string
        created_at: string
        expires_at: string
      }
      expect(lookup.client_name).toBe('Dev Laptop')

      // Approve using lowercase user_code without hyphen
      const approveRes = await fetch(`${baseUrl}/device/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({
          user_code: start.user_code.toLowerCase().replace('-', ''),
          decision: 'approve',
        }),
      })
      expect(approveRes.status).toBe(200)
      expect(await approveRes.json()).toEqual({ status: 'approved', client_name: 'Dev Laptop' })

      // Exchange via application/x-www-form-urlencoded with RFC 8628 grant_type
      currentTime = new Date(currentTime.getTime() + 6_000)
      const form = new URLSearchParams({
        device_code: start.device_code,
        grant_type: DEVICE_GRANT_TYPE,
      })
      const tokenRes = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      })
      expect(tokenRes.status).toBe(200)
      const tokenPayload = (await tokenRes.json()) as {
        access_token: string
        token_type: string
        expires_in: number
      }
      expect(tokenPayload.access_token).toMatch(/^cmp_pat_[0-9a-f]{48}$/)
      expect(tokenPayload.token_type).toBe('Bearer')
      expect(tokenPayload.expires_in).toBe(DEVICE_PAT_EXPIRES_IN_DAYS * 24 * 60 * 60)

      // Single-use: second exchange returns expired_token
      const reuseRes = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(reuseRes.status).toBe(400)
      expect(((await reuseRes.json()) as { error: string }).error).toBe('expired_token')

      // Issued PAT authenticates and appears in /me/tokens
      const authUser = await authenticatePersonalAccessToken(
        dbHandle,
        tokenPayload.access_token,
        currentTime,
      )
      expect(authUser).not.toBeNull()

      const listRes = await fetch(`${baseUrl}/me/tokens`, {
        headers: { cookie: userCookie },
      })
      expect(listRes.status).toBe(200)
      const listed = (await listRes.json()) as { items: Array<{ name: string }> }
      expect(listed.items.some((item) => item.name === 'CLI – Dev Laptop')).toBe(true)
    })

    test('persists slow_down interval increments across polls', async () => {
      currentTime = new Date('2026-12-21T10:00:00.000Z')
      const start = (await (
        await fetch(`${baseUrl}/device/code`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
      ).json()) as { device_code: string }

      const firstPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(((await firstPoll.json()) as { error: string }).error).toBe('authorization_pending')

      // Poll after 2s (< 5s) -> slow_down, interval becomes 10
      currentTime = new Date(currentTime.getTime() + 2_000)
      const secondPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(secondPoll.status).toBe(400)
      expect(await secondPoll.json()).toMatchObject({ error: 'slow_down', interval: 10 })

      // Poll after 6s (< 10s persisted interval) -> slow_down, interval becomes 15
      currentTime = new Date(currentTime.getTime() + 6_000)
      const thirdPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(thirdPoll.status).toBe(400)
      expect(await thirdPoll.json()).toMatchObject({ error: 'slow_down', interval: 15 })

      // Poll after 16s (>= 15s) -> authorization_pending
      currentTime = new Date(currentTime.getTime() + 16_000)
      const fourthPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: start.device_code }),
      })
      expect(fourthPoll.status).toBe(400)
      expect(((await fourthPoll.json()) as { error: string }).error).toBe('authorization_pending')
    })

    test('returns access_denied when denied and expired_token after TTL', async () => {
      currentTime = new Date('2026-12-21T11:00:00.000Z')
      const deniedStart = (await (
        await fetch(`${baseUrl}/device/code`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
      ).json()) as { device_code: string; user_code: string }

      const denyRes = await fetch(`${baseUrl}/device/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: userCookie },
        body: JSON.stringify({ user_code: deniedStart.user_code, decision: 'deny' }),
      })
      expect(denyRes.status).toBe(200)

      const deniedPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: deniedStart.device_code }),
      })
      expect(deniedPoll.status).toBe(400)
      expect(((await deniedPoll.json()) as { error: string }).error).toBe('access_denied')

      // Expired code
      const expStart = (await (
        await fetch(`${baseUrl}/device/code`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
      ).json()) as { device_code: string; user_code: string }

      currentTime = new Date(currentTime.getTime() + 601_000)
      expect(
        (
          await fetch(
            `${baseUrl}/device/verify?user_code=${encodeURIComponent(expStart.user_code)}`,
            {
              headers: { cookie: userCookie },
            },
          )
        ).status,
      ).toBe(404)
      expect(
        (
          await fetch(`${baseUrl}/device/verify`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', cookie: userCookie },
            body: JSON.stringify({ user_code: expStart.user_code, decision: 'approve' }),
          })
        ).status,
      ).toBe(404)
      const expPoll = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: expStart.device_code }),
      })
      expect(expPoll.status).toBe(400)
      expect(((await expPoll.json()) as { error: string }).error).toBe('expired_token')
    })

    test('locks out account after 5 failed user_code attempts and blocks valid code during cooldown', async () => {
      currentTime = new Date('2026-12-21T12:00:00.000Z')
      const fresh = await registerVerifiedUser(baseUrl, createdEmails)
      const validStart = (await (
        await fetch(`${baseUrl}/device/code`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ client_name: 'Lockout Test CLI' }),
        })
      ).json()) as { device_code: string; user_code: string }

      // Invalid format returns the same uniform 404 NOT_FOUND (no oracle).
      const malformedRes = await fetch(`${baseUrl}/device/verify?user_code=0000-IIII`, {
        headers: { cookie: fresh.cookie },
      })
      expect(malformedRes.status).toBe(404)
      expect(apiErrorSchema.parse(await malformedRes.json()).code).toBe('NOT_FOUND')

      for (let i = 0; i < 3; i += 1) {
        const miss = await fetch(`${baseUrl}/device/verify?user_code=BCDF-GHJK`, {
          headers: { cookie: fresh.cookie },
        })
        expect(miss.status).toBe(404)
      }

      // 5th failure locks the account for 15 minutes.
      const fifth = await fetch(`${baseUrl}/device/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: fresh.cookie },
        body: JSON.stringify({ user_code: 'BCDF-GHJK', decision: 'approve' }),
      })
      expect(fifth.status).toBe(429)
      expect(Number(fifth.headers.get('retry-after'))).toBeGreaterThanOrEqual(899)
      expect(apiErrorSchema.parse(await fifth.json()).code).toBe('RATE_LIMITED')

      // Even a valid user_code is blocked while locked and must NOT approve the device.
      const blockedValid = await fetch(`${baseUrl}/device/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: fresh.cookie },
        body: JSON.stringify({ user_code: validStart.user_code, decision: 'approve' }),
      })
      expect(blockedValid.status).toBe(429)
      expect(apiErrorSchema.parse(await blockedValid.json()).code).toBe('RATE_LIMITED')

      const stillPending = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: validStart.device_code }),
      })
      expect(stillPending.status).toBe(400)
      expect(((await stillPending.json()) as { error: string }).error).toBe('authorization_pending')

      // After cooldown expires, approving the valid user_code works (re-create so TTL stays valid).
      currentTime = new Date(currentTime.getTime() + 15 * 60 * 1000 + 1_000)
      const recoveredStart = (await (
        await fetch(`${baseUrl}/device/code`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ client_name: 'Recovered CLI' }),
        })
      ).json()) as { device_code: string; user_code: string }
      const recoveredApprove = await fetch(`${baseUrl}/device/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: fresh.cookie },
        body: JSON.stringify({ user_code: recoveredStart.user_code, decision: 'approve' }),
      })
      expect(recoveredApprove.status).toBe(200)
      const recoveredToken = await fetch(`${baseUrl}/device/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ device_code: recoveredStart.device_code }),
      })
      expect(recoveredToken.status).toBe(200)
    })

    test('never logs device_code, user_code, or access_token during device flow', async () => {
      currentTime = new Date('2026-12-21T13:00:00.000Z')
      const fresh = await registerVerifiedUser(baseUrl, createdEmails)
      const errorLines: string[] = []
      const originalError = console.error
      console.error = (...args: unknown[]) => {
        errorLines.push(args.map(String).join(' '))
      }

      let deviceCode = ''
      let userCode = ''
      let accessToken = ''
      try {
        const infoLines = await captureConsoleLogs(async () => {
          const start = (await (
            await fetch(`${baseUrl}/device/code`, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ client_name: 'Log Safety CLI' }),
            })
          ).json()) as { device_code: string; user_code: string }
          deviceCode = start.device_code
          userCode = start.user_code

          await fetch(`${baseUrl}/device/verify?user_code=${encodeURIComponent(userCode)}`, {
            headers: { cookie: fresh.cookie },
          })
          await fetch(`${baseUrl}/device/verify`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', cookie: fresh.cookie },
            body: JSON.stringify({ user_code: userCode, decision: 'approve' }),
          })
          await fetch(`${baseUrl}/device/token`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ device_code: 'bad-code' }),
          })
          const tokenRes = (await (
            await fetch(`${baseUrl}/device/token`, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ device_code: deviceCode }),
            })
          ).json()) as { access_token: string }
          accessToken = tokenRes.access_token
        })

        const combined = [...infoLines, ...errorLines].join('\n')
        expect(deviceCode).toMatch(/^[0-9a-f]{64}$/)
        expect(accessToken).toMatch(/^cmp_pat_[0-9a-f]{48}$/)
        expect(combined).not.toContain(deviceCode)
        expect(combined).not.toContain(userCode)
        expect(combined).not.toContain(accessToken)
      } finally {
        console.error = originalError
      }
    })
  },
)
