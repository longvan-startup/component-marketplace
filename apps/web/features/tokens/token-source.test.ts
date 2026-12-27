import { expect, test } from 'bun:test'
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
import { createHttpTokenSource, createMockTokenSource, tokenState } from './token-source'

const ID = '0b6f5e0e-5a43-4f4f-9a53-2f0a8d3f6a11'
const item = (extra: Record<string, unknown> = {}) => ({
  id: ID,
  name: 'CI',
  tokenPrefix: 'cmp_pat_ab12',
  expiresAt: null,
  lastUsedAt: null,
  revokedAt: null,
  createdAt: '2026-12-07T01:00:00.000Z',
  ...extra,
})

const http = (handler: (url: string, init: RequestInit) => Response) =>
  createHttpTokenSource({
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async (input, init) => handler(String(input), init as RequestInit),
  })

test('list reads /me/tokens with the session cookie', async () => {
  let seen: { url: string; credentials?: RequestCredentials } | undefined
  const items = await http((url, init) => {
    seen = { url, credentials: init.credentials }
    return Response.json({ items: [item()] })
  }).list()

  expect(seen).toEqual({ url: 'https://api.luva.test/me/tokens', credentials: 'include' })
  expect(items[0]?.tokenPrefix).toBe('cmp_pat_ab12')
})

test('create posts the name and expiry, and returns the plain token once', async () => {
  let body: unknown
  const created = await http((_url, init) => {
    body = JSON.parse(String(init.body))
    return Response.json({ item: item(), token: 'cmp_pat_secret' }, { status: 201 })
  }).create({ name: 'CI', expiresInDays: 90 })

  expect(body).toEqual({ name: 'CI', expiresInDays: 90 })
  expect(created.token).toBe('cmp_pat_secret')
})

test('revoke sends DELETE with no body to the token id', async () => {
  let seen: { url: string; method?: string; body?: unknown } | undefined
  const revoked = await http((url, init) => {
    seen = { url, method: init.method, body: init.body }
    return Response.json({ item: item({ revokedAt: '2026-12-07T02:00:00.000Z' }) })
  }).revoke(ID)

  expect(seen?.url).toBe(`https://api.luva.test/me/tokens/${ID}`)
  expect(seen?.method).toBe('DELETE')
  expect(seen?.body).toBeUndefined()
  expect(revoked.revokedAt).not.toBeNull()
})

test('a 401 surfaces as an ApiClientError with its status', async () => {
  const source = http(() => new Response('{}', { status: 401 }))
  const error = await source.list().catch((reason) => reason)
  expect(error).toBeInstanceOf(ApiClientError)
  expect((error as ApiClientError).status).toBe(401)
})

test('the mock source creates, lists and revokes in memory', async () => {
  const clock = new Date('2026-12-07T01:00:00.000Z')
  const source = createMockTokenSource(() => clock)

  const { item: made, token } = await source.create({ name: 'Laptop', expiresInDays: 30 })
  expect(token.startsWith('cmp_pat_')).toBe(true)
  expect(made.expiresAt).toBe('2027-01-06T01:00:00.000Z')
  expect(token.startsWith(made.tokenPrefix)).toBe(true)

  expect((await source.list()).map((entry) => entry.name)).toEqual(['Laptop'])
  const revoked = await source.revoke(made.id)
  expect(revoked.revokedAt).toBe(clock.toISOString())
  expect((await source.list())[0]?.revokedAt).toBe(clock.toISOString())
})

test('token state follows the dates, and revoked wins over expired', () => {
  const now = new Date('2026-12-07T00:00:00.000Z')
  const base = item() as Parameters<typeof tokenState>[0]
  expect(tokenState(base, now)).toBe('active')
  expect(tokenState({ ...base, expiresAt: '2026-12-06T00:00:00.000Z' }, now)).toBe('expired')
  expect(tokenState({ ...base, expiresAt: '2026-12-08T00:00:00.000Z' }, now)).toBe('active')
  expect(
    tokenState(
      { ...base, expiresAt: '2026-12-06T00:00:00.000Z', revokedAt: '2026-12-05T00:00:00.000Z' },
      now,
    ),
  ).toBe('revoked')
})
