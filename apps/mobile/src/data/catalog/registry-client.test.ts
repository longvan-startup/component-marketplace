import { describe, expect, test } from 'bun:test'

import { fetchRelease } from './registry-client'

const item = { slug: 'stone-skip', latestVersion: '1.0.0' }
const respond = (status: number, body: unknown = {}) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch
const load = (fetchImpl: typeof fetch, live = true) =>
  fetchRelease(item, { apiBaseUrl: 'http://api.test', live, fetchImpl })
const release = (version: string) => ({
  item: { slug: 'stone-skip', version, files: [{ path: 'stone-skip.tsx', content: 'x' }] },
})

describe('fetchRelease', () => {
  test('demo data never calls the API', async () => {
    expect((await load(respond(500), false)).status).toBe('mock')
  })
  test('maps refusals to the step that fixes them', async () => {
    expect((await load(respond(401))).status).toBe('unauthenticated')
    expect((await load(respond(403))).status).toBe('membership-required')
    expect((await load(respond(500))).status).toBe('unavailable')
  })
  test('only accepts the version shown in the catalog', async () => {
    expect((await load(respond(200, release('1.0.0')))).status).toBe('ready')
    expect((await load(respond(200, release('2.0.0')))).status).toBe('unavailable')
  })
  test('sends the session cookie', async () => {
    let sent: RequestInit | undefined
    const spy = (async (_url: string, init?: RequestInit) => {
      sent = init
      return new Response(JSON.stringify(release('1.0.0')))
    }) as unknown as typeof fetch
    await fetchRelease(item, {
      apiBaseUrl: 'http://api.test',
      live: true,
      fetchImpl: spy,
    })
    expect(sent).toMatchObject({ credentials: 'include' })
  })
})
