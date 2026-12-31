import { afterAll, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { createHash } from 'node:crypto'
import express from 'express'
import { createGitHubConnections, type GitHubConnections } from './connection'
import { createGitHubApp } from './github-app'
import { registerConnectionRoutes } from './routes'

const TOKEN = 'ghu_token_value'
const PAGE = 'https://admin.test/control-room'
const HOUR = 60 * 60 * 1000

let clock: number
let admin: string
let granted: object
let sent: { url: string; body: string }[]

const fakeFetch = (async (url: string, init?: RequestInit) => {
  sent.push({ url, body: String(init?.body ?? '') })
  if (url.endsWith('/access_token')) return Response.json(granted)
  if (url.endsWith('/user')) return Response.json({ id: 7, login: 'dev' })
  return new Response(null, { status: 204 })
}) as unknown as typeof fetch

const log = spyOn(console, 'log').mockImplementation(() => {})
const app = express()
const api = express.Router()
app.use(api)

const connections: GitHubConnections = createGitHubConnections({
  app: createGitHubApp({
    clientId: 'client',
    clientSecret: 'client-secret',
    callbackUrl: 'https://admin.test/api/admin/control-room/github/callback',
    fetchImpl: fakeFetch,
  }),
  secret: 's'.repeat(32),
  secure: true,
  now: () => new Date(clock),
})
registerConnectionRoutes(api, {
  adminGuard: [
    (req, res, next) => {
      if (!admin) return void res.status(403).end()
      req.authSession = { user: { id: admin } } as typeof req.authSession
      next()
    },
  ],
  connections: () => connections,
  pageUrl: () => PAGE,
})
api.get('/who', (req, res) => {
  res.json(connections.current(req, admin))
})
const server = app.listen(0)
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`
afterAll(() => {
  server.close()
  log.mockRestore()
})

beforeEach(() => {
  clock = Date.parse('2026-12-31T08:00:00Z')
  admin = 'admin-1'
  granted = { access_token: TOKEN, expires_in: 28_800 }
  sent = []
})

const get = (path: string, cookie = '') =>
  fetch(`${base}${path}`, { headers: { cookie }, redirect: 'manual' })
/** The cookies a browser keeps from an answer, without the ones it removes. */
const kept = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((line) => line.split(';', 1)[0] ?? '')
    .filter((pair) => !pair.endsWith('='))
    .join('; ')

async function begin() {
  const response = await get('/admin/control-room/github/connect')
  const url = new URL(response.headers.get('location') ?? '')
  return { response, url, cookie: kept(response), state: url.searchParams.get('state') }
}
const comeBack = (state: string | null, cookie: string) =>
  get(`/admin/control-room/github/callback?code=c0de&state=${state}`, cookie)
async function connect() {
  const { state, cookie } = await begin()
  return comeBack(state, cookie)
}
const who = async (cookie: string) => (await get('/who', cookie)).json()

describe('connecting a GitHub account', () => {
  test('sends the browser to GitHub with a state and a PKCE challenge', async () => {
    const { response, url } = await begin()
    expect(response.status).toBe(302)
    expect(url.origin + url.pathname).toBe('https://github.com/login/oauth/authorize')
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('code_challenge')).toHaveLength(43)
    expect(url.searchParams.has('prompt')).toBe(false)
    const other = await get('/admin/control-room/github/connect?switch=1')
    expect(other.headers.get('location')).toContain('prompt=select_account')
  })

  test('keeps the account in a cookie that page scripts and readers cannot open', async () => {
    const { url, state, cookie } = await begin()
    const back = await comeBack(state, cookie)
    expect(back.headers.get('location')).toBe(PAGE)
    const line = back.headers.getSetCookie().find((entry) => entry.startsWith('luva-control-room='))
    expect(line).toContain('HttpOnly')
    expect(line).toContain('Secure')
    expect(line).toContain('SameSite=Lax')
    expect(line).not.toContain(TOKEN)
    expect(await who(kept(back))).toMatchObject({ accountId: '7', login: 'dev', token: TOKEN })
    const verifier = new URLSearchParams(sent[0]?.body).get('code_verifier') ?? ''
    const challenge = createHash('sha256').update(verifier).digest('base64url')
    expect(url.searchParams.get('code_challenge')).toBe(challenge)
  })

  test('refuses an answer that this browser and this admin did not ask for', async () => {
    const { state, cookie } = await begin()
    const failed = `${PAGE}?github=failed`
    const location = async (answer: Promise<Response>) => (await answer).headers.get('location')
    expect(await location(comeBack('other', cookie))).toBe(failed)
    expect(await location(comeBack(state, ''))).toBe(failed)
    admin = 'admin-2'
    expect(await location(comeBack(state, cookie))).toBe(failed)
    admin = 'admin-1'
    clock += HOUR
    expect(await location(comeBack(state, cookie))).toBe(failed)
    expect(sent).toEqual([])
  })

  test('shows a refused code on the page, and says nothing when the admin cancelled', async () => {
    granted = { error: 'bad_verification_code' }
    const refused = await connect()
    expect(refused.headers.get('location')).toBe(`${PAGE}?github=failed`)
    expect(kept(refused)).toBe('')
    const { state, cookie } = await begin()
    const path = `/admin/control-room/github/callback?error=access_denied&state=${state}`
    expect((await get(path, cookie)).headers.get('location')).toBe(PAGE)
  })
})

describe('a kept connection', () => {
  test('belongs to one admin, ends in time and cannot be changed', async () => {
    const cookie = kept(await connect())
    admin = 'admin-2'
    expect(await who(cookie)).toBeNull()
    admin = 'admin-1'
    const flipped = cookie.slice(0, -4) + (cookie.endsWith('AAAA') ? 'BBBB' : 'AAAA')
    expect(await who(flipped)).toBeNull()
    clock += 8 * HOUR
    expect(await who(cookie)).toBeNull()
  })

  test('the cookie of an attempt does not open as a connection', async () => {
    const { cookie } = await begin()
    expect(await who(cookie.replace('-attempt', ''))).toBeNull()
  })

  test('disconnecting removes the cookie and ends the token on GitHub', async () => {
    const cookie = kept(await connect())
    const path = `${base}/admin/control-room/github/disconnect`
    const response = await fetch(path, { method: 'POST', headers: { cookie } })
    expect(await response.json()).toEqual({ status: 'disconnected' })
    expect(kept(response)).toBe('')
    expect(sent.at(-1)).toEqual({
      url: 'https://api.github.com/applications/client/token',
      body: JSON.stringify({ access_token: TOKEN }),
    })
  })

  test('only an admin can connect, come back or disconnect', async () => {
    admin = ''
    expect((await get('/admin/control-room/github/connect')).status).toBe(403)
    expect((await comeBack('x', '')).status).toBe(403)
    const path = `${base}/admin/control-room/github/disconnect`
    expect((await fetch(path, { method: 'POST' })).status).toBe(403)
  })
})
