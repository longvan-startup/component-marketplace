import { describe, expect, test } from 'bun:test'

import { fetchSessionUser, pingApiHealth, signInWithEmail, signOutFromApi } from './auth-client'

const MOCK_USER = {
  id: 'usr_01',
  email: 'dev@luva.ui',
  name: 'Luva Dev',
  emailVerified: true,
  role: 'user',
} as const

describe('mobile auth HTTP client', () => {
  test('signInWithEmail parses Better Auth response through shared schema', async () => {
    const fakeFetch = (async () =>
      new Response(
        JSON.stringify({
          redirect: false,
          token: 'tok_abc',
          user: MOCK_USER,
        }),
        { status: 200 },
      )) as unknown as typeof fetch

    const result = await signInWithEmail(
      'http://localhost:4000',
      { email: 'dev@luva.ui', password: 'password123' },
      fakeFetch,
    )
    expect(result.token).toBe('tok_abc')
    expect(result.user.email).toBe('dev@luva.ui')
  })

  test('signInWithEmail maps 401 to INVALID_CREDENTIALS', async () => {
    const fakeFetch = (async () => new Response('{}', { status: 401 })) as unknown as typeof fetch
    await expect(
      signInWithEmail(
        'http://localhost:4000',
        { email: 'dev@luva.ui', password: 'wrong' },
        fakeFetch,
      ),
    ).rejects.toThrow('INVALID_CREDENTIALS')
  })

  test('fetchSessionUser and signOutFromApi parse shared contracts', async () => {
    const sessionFetch = (async () =>
      new Response(
        JSON.stringify({
          session: { id: 's1', userId: 'usr_01', expiresAt: '2027-01-01T00:00:00Z' },
          user: MOCK_USER,
        }),
        { status: 200 },
      )) as unknown as typeof fetch

    const user = await fetchSessionUser('http://localhost:4000', 'tok_abc', sessionFetch)
    expect(user?.name).toBe('Luva Dev')

    const signOutFetch = (async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 })) as unknown as typeof fetch
    expect(await signOutFromApi('http://localhost:4000', 'tok_abc', signOutFetch)).toBe(true)
  })

  test('pingApiHealth handles reachable and unreachable responses', async () => {
    const okFetch = (async () =>
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })) as unknown as typeof fetch
    const okResult = await pingApiHealth('http://localhost:4000', okFetch)
    expect(okResult.ok).toBe(true)
    expect(okResult.status).toBe(200)

    const failFetch = (async () => {
      throw new Error('ECONNREFUSED')
    }) as unknown as typeof fetch
    const failResult = await pingApiHealth('http://localhost:4000', failFetch)
    expect(failResult.ok).toBe(false)
  })
})
