import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
import { createSyncedSlugs } from './synced-slugs'

const KEY = 'test-slugs'
const origWindow = globalThis.window
let storage: Map<string, string>

/** One account on a fake server; `fail` decides which saves are refused. */
function setup(server: string[] = [], options: { newestFirst?: boolean } = {}) {
  const state = {
    server: new Set(server),
    calls: [] as string[],
    fail: (_slug: string, _on: boolean): Error | null => null,
    listFails: false,
  }
  const store = createSyncedSlugs({
    storageKey: KEY,
    ...options,
    fetchSlugs: async () => {
      state.calls.push('list')
      if (state.listFails) throw new ApiClientError('/list', 503, 'down')
      return [...state.server]
    },
    saveSlug: async (slug, on) => {
      state.calls.push(`${on ? '+' : '-'}${slug}`)
      await Promise.resolve()
      const error = state.fail(slug, on)
      if (error) throw error
      if (on) state.server.add(slug)
      else state.server.delete(slug)
    },
  })
  return { state, store }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 5))
const guest = () => JSON.parse(storage.get(KEY) ?? '[]') as string[]
const noop = () => {}
const refused = (status: number) => new ApiClientError('/save', status, 'refused')

beforeEach(() => {
  storage = new Map()
  globalThis.window = {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    addEventListener: noop,
    removeEventListener: noop,
  } as unknown as Window & typeof globalThis
})

afterEach(() => {
  if (origWindow === undefined) {
    // @ts-expect-error test cleanup
    delete globalThis.window
  } else {
    globalThis.window = origWindow
  }
})

describe('guest', () => {
  test('toggles, persists and never calls the server', async () => {
    const { state, store } = setup([], { newestFirst: true })
    store.subscribe(noop)
    expect(store.toggle('a')).toBe(true)
    expect(store.toggle('b')).toBe(true)
    expect(store.read()).toEqual(['b', 'a'])
    expect(store.read()).toBe(store.read())
    expect(guest()).toEqual(['b', 'a'])
    expect(store.toggle('a')).toBe(false)
    expect(store.read()).toEqual(['b'])
    await settle()
    expect(state.calls).toEqual([])
  })

  test('reads damaged storage as an empty list', () => {
    storage.set(KEY, '{broken')
    expect(setup().store.read()).toEqual([])
  })
})

describe('signing in', () => {
  test('never mixes the guest list with the account', async () => {
    storage.set(KEY, '["a","b"]')
    const { state, store } = setup(['b', 'c'])
    store.subscribe(noop)
    store.setUser(null)
    store.setUser('u1')
    expect(store.read()).toEqual([])
    await settle()
    expect(store.read()).toEqual(['b', 'c'])
    store.toggle('d')
    await settle()
    expect([...state.server]).toEqual(['b', 'c', 'd'])
    expect(state.calls).toEqual(['list', '+d'])
    expect(guest()).toEqual(['a', 'b'])
  })

  test('a pick made before the session was known goes to its owner only', async () => {
    storage.set(KEY, '["a"]')
    const { state, store } = setup(['c'])
    store.subscribe(noop)
    store.toggle('b')
    store.toggle('x')
    store.toggle('x')
    store.setUser('u1')
    await settle()
    expect(store.read()).toEqual(['c', 'b'])
    expect([...state.server]).toEqual(['c', 'b'])
    expect(guest()).toEqual(['a'])
  })

  test('loads the list only when a page shows it, and once', async () => {
    const { state, store } = setup(['a'])
    store.setUser('u1')
    await settle()
    expect(state.calls).toEqual([])
    store.subscribe(noop)
    store.subscribe(noop)
    await settle()
    expect(state.calls).toEqual(['list'])
    expect(store.read()).toEqual(['a'])
  })

  test('a pick made while the list loads is kept', async () => {
    const { state, store } = setup(['a'])
    store.subscribe(noop)
    store.setUser('u1')
    store.toggle('b')
    await settle()
    expect(store.read()).toEqual(['a', 'b'])
    expect([...state.server]).toEqual(['a', 'b'])
  })

  test('tries again after the account list failed to load', async () => {
    const { state, store } = setup(['a'])
    state.listFails = true
    store.subscribe(noop)
    store.setUser('u1')
    await settle()
    state.listFails = false
    store.toggle('b')
    await settle()
    expect(store.read()).toEqual(['a', 'b'])
    expect([...state.server]).toEqual(['a', 'b'])
  })
})

describe('signing out', () => {
  test('leaves nothing of the account behind for the next person', async () => {
    const { store } = setup(['a'])
    store.subscribe(noop)
    store.setUser('u1')
    await settle()
    store.toggle('b')
    await settle()
    store.setUser(null)
    expect(store.read()).toEqual([])
    expect(guest()).toEqual([])
  })

  test('ignores an account list that arrives after sign-out', async () => {
    const { store } = setup(['a'])
    store.subscribe(noop)
    store.setUser('u1')
    store.setUser(null)
    await settle()
    expect(store.read()).toEqual([])
  })
})

describe('saving', () => {
  test('a failed save undoes only its own slug', async () => {
    const { state, store } = setup(['a'])
    store.subscribe(noop)
    store.setUser('u1')
    await settle()
    state.fail = (slug) => (slug === 'bad' ? refused(500) : null)
    store.toggle('bad')
    store.toggle('good')
    expect(store.read()).toEqual(['a', 'bad', 'good'])
    await settle()
    expect(store.read()).toEqual(['a', 'good'])
    state.fail = () => refused(500)
    store.toggle('a')
    await settle()
    expect(store.read()).toContain('a')
  })

  test('quick double clicks end on the last choice', async () => {
    const { state, store } = setup()
    store.subscribe(noop)
    store.setUser('u1')
    await settle()
    store.toggle('a')
    store.toggle('a')
    store.toggle('b')
    store.toggle('b')
    store.toggle('b')
    await settle()
    expect(store.read()).toEqual(['b'])
    expect([...state.server]).toEqual(['b'])
  })
})
