import { describe, expect, test } from 'bun:test'

import { favoritesRemote, joinedRemote } from './remotes'

const SLUG = 'stone-skip'

/** Answers every request with `body` and records what was asked. */
function api(body: unknown) {
  const calls: string[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push(`${init.method ?? 'GET'} ${url} ${init.body ?? '-'}`)
    return Response.json(body)
  }) as unknown as typeof fetch
  return { calls, options: { baseUrl: 'https://x.test/api', fetchImpl } }
}

describe('account list remotes', () => {
  test.each([
    ['/me/favorites', favoritesRemote, { favorited: true }],
    ['/community/memberships', joinedRemote, { joined: true }],
  ] as const)('%s reads, adds and removes', async (path, remote, done) => {
    const list = api({ slugs: [SLUG] })
    expect(await remote.fetch(list.options)).toEqual([SLUG])
    const save = api({ slug: SLUG, ...done })
    await remote.save(save.options, SLUG, true)
    await remote.save(save.options, SLUG, false)
    expect([...list.calls, ...save.calls]).toEqual([
      `GET https://x.test/api${path} -`,
      `PUT https://x.test/api${path}/${SLUG} -`,
      `DELETE https://x.test/api${path}/${SLUG} -`,
    ])
  })
})
