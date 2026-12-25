/**
 * Google and GitHub sign-in starts an OAuth redirect. The authorize URL is
 * built by Better Auth and its state row needs Postgres, so this file follows
 * the other auth integration tests and skips without TEST_DATABASE_URL.
 */

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { fileURLToPath } from 'node:url'
import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { eq } from 'drizzle-orm'
import { createServer, shutdown } from '../index'
import { makeTestEnv } from '../test-env'
import { createAuth } from './config'

const TEST_DB_URL = process.env.TEST_DATABASE_URL
const describeIntegration = TEST_DB_URL ? describe : describe.skip

const AUTH_TEST_SECRET = 'auth-integration-test-secret-long-enough-32'
const GOOGLE_SECRET = 'test-google-client-secret'
const GITHUB_SECRET = 'test-github-client-secret'

describeIntegration('social sign-in (integration, requires TEST_DATABASE_URL)', () => {
  if (!TEST_DB_URL) return

  let dbHandle: DatabaseHandle
  let baseUrl: string
  let env: ReturnType<typeof makeTestEnv>
  let closeServer: () => Promise<void> = async () => {}

  beforeAll(async () => {
    const dbDir = fileURLToPath(new URL('../../../../packages/db', import.meta.url))
    const migrate = Bun.spawnSync({
      cmd: ['bun', 'run', 'db:migrate'],
      cwd: dbDir,
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if (migrate.exitCode !== 0) throw new Error(`db:migrate failed (exit ${migrate.exitCode})`)

    dbHandle = createDbHandle(TEST_DB_URL, { connectTimeout: 10 })
    env = makeTestEnv({
      PORT: 0,
      DATABASE_URL: TEST_DB_URL,
      CORS_ORIGINS: undefined,
      BETTER_AUTH_SECRET: AUTH_TEST_SECRET,
      BETTER_AUTH_URL: 'http://127.0.0.1:4000',
      GOOGLE_CLIENT_ID: 'test-google-client',
      GOOGLE_CLIENT_SECRET: GOOGLE_SECRET,
      GITHUB_CLIENT_ID: 'test-github-client',
      GITHUB_CLIENT_SECRET: GITHUB_SECRET,
    })
    const { app } = createServer({
      env,
      db: dbHandle,
    })
    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    baseUrl = `http://127.0.0.1:${port}`
    closeServer = () => shutdown({ server, db: dbHandle })
  })

  afterAll(async () => {
    if (!TEST_DB_URL) return
    await closeServer()
  })

  test('Google and GitHub return authorize URLs and an unknown provider is rejected', async () => {
    const start = (provider: string) =>
      fetch(`${baseUrl}/api/auth/sign-in/social`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:4000' },
        body: JSON.stringify({
          provider,
          callbackURL: 'http://127.0.0.1:4000/',
          errorCallbackURL: 'http://127.0.0.1:4000/login',
          newUserCallbackURL: 'http://127.0.0.1:4000/',
          disableRedirect: true,
        }),
      })

    const google = await start('google')
    expect(google.status).toBe(200)
    const googleBody = (await google.json()) as { url: string }
    expect(new URL(googleBody.url).hostname).toBe('accounts.google.com')
    expect(googleBody.url).not.toContain(GOOGLE_SECRET)

    const github = await start('github')
    expect(github.status).toBe(200)
    const githubBody = (await github.json()) as { url: string }
    expect(new URL(githubBody.url).hostname).toBe('github.com')
    expect(githubBody.url).not.toContain(GITHUB_SECRET)

    const listed = await fetch(`${baseUrl}/api/social-providers`)
    expect(listed.status).toBe(200)
    expect(await listed.json()).toEqual({ providers: ['google', 'github'] })

    const missing = await start('apple')
    expect(missing.status).toBeGreaterThanOrEqual(400)
    const missingBody = (await missing.json()) as { code?: string }
    expect(missingBody.code).not.toContain(GOOGLE_SECRET)
  })

  describe('from the mobile app', () => {
    const APP_URL = 'luva://signed-in'
    const EMAIL = `mobile-${crypto.randomUUID()}@example.test`
    const realFetch = globalThis.fetch

    /* stands in for GitHub: the token exchange and the profile */
    beforeAll(() => {
      const replies: Record<string, unknown> = {
        'https://github.com/login/oauth/access_token': {
          access_token: 'gh-test-token',
          token_type: 'bearer',
          scope: 'read:user,user:email',
        },
        'https://api.github.com/user': { id: 4242, login: 'dev', name: 'Dev', email: EMAIL },
        'https://api.github.com/user/emails': [
          { email: EMAIL, primary: true, verified: true, visibility: 'private' },
        ],
      }
      globalThis.fetch = Object.assign(
        async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
          const url = input instanceof Request ? input.url : String(input)
          return url in replies ? Response.json(replies[url]) : realFetch(input, init)
        },
        { preconnect: realFetch.preconnect },
      )
    })
    afterAll(async () => {
      globalThis.fetch = realFetch
      await dbHandle.db.delete(schema.users).where(eq(schema.users.email, EMAIL))
    })

    const start = (callbackURL: string) =>
      fetch(`${baseUrl}/api/auth/sign-in/social`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:4000' },
        body: JSON.stringify({
          provider: 'github',
          callbackURL,
          errorCallbackURL: callbackURL,
          newUserCallbackURL: callbackURL,
          disableRedirect: true,
        }),
      })
    const openPage = (authorizationURL: string) =>
      fetch(
        `${baseUrl}/api/auth/expo-authorization-proxy?${new URLSearchParams({ authorizationURL })}`,
        { redirect: 'manual' },
      )
    const comeBack = (state: string, cookie: string) =>
      fetch(`${baseUrl}/api/auth/callback/github?${new URLSearchParams({ code: 'c', state })}`, {
        redirect: 'manual',
        headers: { cookie },
      })

    test('the session comes back in the link and works as a cookie', async () => {
      const { url } = (await (await start(APP_URL)).json()) as { url: string }
      const page = await openPage(url)
      expect(page.status).toBe(302)
      expect(page.headers.get('location')).toBe(url)

      const stateCookie = (page.headers.get('set-cookie') ?? '').split(';')[0] ?? ''
      const back = await comeBack(new URL(url).searchParams.get('state') ?? '', stateCookie)
      const link = new URL(back.headers.get('location') ?? '')
      expect(`${link.protocol}//${link.host}`).toBe(APP_URL)

      const session = /better-auth\.session_token=[^;,]+/.exec(
        link.searchParams.get('cookie') ?? '',
      )
      const me = await fetch(`${baseUrl}/api/auth/get-session`, {
        headers: { cookie: session?.[0] ?? '' },
      })
      expect(((await me.json()) as { user: { email: string } }).user.email).toBe(EMAIL)
    })

    test('a browser that did not open the page gets no session', async () => {
      const { url } = (await (await start(APP_URL)).json()) as { url: string }
      const back = await comeBack(new URL(url).searchParams.get('state') ?? '', '')
      expect(back.headers.get('location')).not.toContain('session_token')
      expect(back.headers.get('set-cookie') ?? '').not.toContain('session_token=')
    })

    /* Better Auth skips its callback check under NODE_ENV=test, so this asks the list itself */
    test('other apps, other luva:// pages and unknown providers are refused', async () => {
      const auth = createAuth(dbHandle.db, env)
      const context = await auth.$context
      expect(context.isTrustedOrigin(APP_URL)).toBe(true)
      for (const url of ['evil://signed-in', 'luva://account', 'exp://127.0.0.1:8081']) {
        expect(context.isTrustedOrigin(url)).toBe(false)
      }
      expect((await openPage('https://evil.test/authorize?state=s')).status).toBe(400)
    })

    test('a web sign-in never carries the session in its link', async () => {
      const { url } = (await (await start('http://127.0.0.1:4000/')).json()) as { url: string }
      const stateCookie =
        ((await openPage(url)).headers.get('set-cookie') ?? '').split(';')[0] ?? ''
      const back = await comeBack(new URL(url).searchParams.get('state') ?? '', stateCookie)
      expect(back.headers.get('location')).toBe('http://127.0.0.1:4000/')
      expect(back.headers.get('set-cookie')).toContain('session_token=')
    })
  })
})
