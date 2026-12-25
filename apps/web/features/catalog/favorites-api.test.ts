import { describe, expect, test } from 'bun:test'
import { fetchJoinedComponentSlugs, setJoinedComponentSlug } from '../community/memberships-api'
import { fetchFavoriteSlugs, setFavoriteSlug } from './favorites-api'

describe('favorites & memberships HTTP adapters', () => {
  test('calls /me/favorites with cookies and PUT/DELETE methods', async () => {
    const calls: Array<{ url: string; method?: string; credentials?: RequestCredentials }> = []
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input)
      calls.push({ url, method: init?.method, credentials: init?.credentials })
      if (url.endsWith('/me/favorites')) {
        return new Response(JSON.stringify({ slugs: ['stone-skip'] }), { status: 200 })
      }
      const favorited = init?.method === 'PUT'
      return new Response(JSON.stringify({ slug: 'stone-skip', favorited }), { status: 200 })
    }

    const opts = {
      publicApiUrl: 'https://api.example.test',
      runtime: 'browser' as const,
      fetchImpl,
    }
    expect(await fetchFavoriteSlugs(opts)).toEqual({ slugs: ['stone-skip'] })
    expect(await setFavoriteSlug('stone-skip', true, opts)).toEqual({
      slug: 'stone-skip',
      favorited: true,
    })
    expect(await setFavoriteSlug('stone-skip', false, opts)).toEqual({
      slug: 'stone-skip',
      favorited: false,
    })

    expect(calls[0]).toMatchObject({
      url: 'https://api.example.test/me/favorites',
      credentials: 'include',
    })
    expect(calls[1]).toMatchObject({
      url: 'https://api.example.test/me/favorites/stone-skip',
      method: 'PUT',
      credentials: 'include',
    })
    expect(calls[2]).toMatchObject({
      url: 'https://api.example.test/me/favorites/stone-skip',
      method: 'DELETE',
      credentials: 'include',
    })
  })

  test('calls /community/memberships with cookies and PUT/DELETE methods', async () => {
    const calls: Array<{ url: string; method?: string }> = []
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input)
      calls.push({ url, method: init?.method })
      if (url.endsWith('/community/memberships')) {
        return new Response(JSON.stringify({ slugs: ['glass-bubble'] }), { status: 200 })
      }
      return new Response(
        JSON.stringify({ slug: 'glass-bubble', joined: init?.method === 'PUT' }),
        { status: 200 },
      )
    }

    const opts = {
      publicApiUrl: 'https://api.example.test',
      runtime: 'browser' as const,
      fetchImpl,
    }
    expect(await fetchJoinedComponentSlugs(opts)).toEqual({ slugs: ['glass-bubble'] })
    expect(await setJoinedComponentSlug('glass-bubble', true, opts)).toEqual({
      slug: 'glass-bubble',
      joined: true,
    })
    expect(await setJoinedComponentSlug('glass-bubble', false, opts)).toEqual({
      slug: 'glass-bubble',
      joined: false,
    })

    expect(calls.map((c) => `${c.method ?? 'GET'} ${c.url}`)).toEqual([
      'GET https://api.example.test/community/memberships',
      'PUT https://api.example.test/community/memberships/glass-bubble',
      'DELETE https://api.example.test/community/memberships/glass-bubble',
    ])
  })
})
