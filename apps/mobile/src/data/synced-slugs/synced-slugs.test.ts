import { describe, expect, test } from 'bun:test'

import { ApiClientError } from '../http/api-client'
import { createSyncedSlugs } from './synced-slugs'

const API = { baseUrl: 'https://api.example.test' }
const settle = () => new Promise((resolve) => setTimeout(resolve, 5))
const refused = (status: number) => new ApiClientError('/save', status, 'refused')

/** One phone and one account on a fake server; `fail` decides which saves are refused. */
function setup(phone: string[] = [], server: string[] = [], newestFirst = false) {
  const state = {
    phone: phone as readonly string[],
    server: new Set(server),
    calls: [] as string[],
    fail: (_slug: string): Error | null => null,
    listFails: false,
    beforeList: async () => {},
  }
  const store = createSyncedSlugs({
    newestFirst,
    storage: {
      read: async () => state.phone,
      write: (slugs) => {
        state.phone = slugs
      },
    },
    remote: {
      fetch: async () => {
        state.calls.push('list')
        const slugs = [...state.server]
        await state.beforeList()
        if (state.listFails) throw refused(503)
        return slugs
      },
      save: async (_api, slug, on) => {
        state.calls.push(`${on ? '+' : '-'}${slug}`)
        await Promise.resolve()
        const error = state.fail(slug)
        if (error) throw error
        if (on) state.server.add(slug)
        else state.server.delete(slug)
      },
    },
  })
  const signIn = async () => {
    store.setUser('u1', API)
    await settle()
  }
  return { state, store, signIn }
}

describe('guest', () => {
  test('keeps the list on the phone and never calls the server', async () => {
    const { state, store } = setup(['a'], [], true)
    store.toggle('b') // before the phone's list was read
    await settle()
    expect(store.read()).toEqual(['b', 'a'])
    store.toggle('a')
    expect(store.read()).toEqual(['b'])
    expect(state.phone).toEqual(['b'])
    expect(state.calls).toEqual([])
  })
})

describe('signing in and out', () => {
  test('never mixes the phone list with the account', async () => {
    const { state, store, signIn } = setup(['a', 'b'], ['b', 'c'])
    store.subscribe(() => {})
    store.setUser(null, API)
    await signIn()
    expect(store.read()).toEqual(['b', 'c'])
    store.toggle('d')
    await settle()
    expect([...state.server]).toEqual(['b', 'c', 'd'])
    expect(state.calls).toEqual(['list', '+d'])
    expect(state.phone).toEqual(['a', 'b'])
    store.setUser(null, API)
    expect(store.read()).toEqual(['a', 'b'])
  })

  test('a pick made before the session was known goes to its owner only', async () => {
    const { state, store, signIn } = setup(['a'], ['c'])
    store.toggle('b')
    await settle()
    await signIn()
    expect(store.read()).toEqual(['c', 'b'])
    expect([...state.server]).toEqual(['c', 'b'])
    expect(state.phone).toEqual(['a'])
  })

  test('a failed save while signed in is not kept on the phone', async () => {
    const { state, store, signIn } = setup()
    state.listFails = true
    state.fail = () => refused(500)
    await signIn()
    store.toggle('a')
    await settle()
    expect(store.read()).toEqual([])
    expect(state.phone).toEqual([])
  })

  test('leaves nothing of the account behind for the next person', async () => {
    const { state, store, signIn } = setup([], ['a'])
    await signIn()
    store.toggle('b')
    await settle()
    store.setUser(null, API)
    expect(store.read()).toEqual([])
    expect(state.phone).toEqual([])
  })

  test('ignores an account list that arrives after sign-out', async () => {
    const { store } = setup([], ['a'])
    store.setUser('u1', API)
    store.setUser(null, API)
    await settle()
    expect(store.read()).toEqual([])
  })
})

describe('saving', () => {
  test('a failed save undoes only its own slug', async () => {
    const { state, store, signIn } = setup([], ['a'])
    await signIn()
    state.fail = (slug) => (slug === 'bad' ? refused(500) : null)
    store.toggle('bad')
    store.toggle('good')
    expect(store.read()).toEqual(['a', 'bad', 'good'])
    await settle()
    expect(store.read()).toEqual(['a', 'good'])
  })

  test('quick double taps end on the last choice', async () => {
    const { state, store, signIn } = setup()
    await signIn()
    for (const slug of ['a', 'a', 'b', 'b', 'b']) store.toggle(slug)
    await settle()
    expect(store.read()).toEqual(['b'])
    expect([...state.server]).toEqual(['b'])
  })
})

describe('returning to the app', () => {
  test('shows changes made on another device', async () => {
    const { state, store, signIn } = setup([], ['a'])
    await signIn()
    state.server = new Set(['b'])
    await store.refresh()
    expect(store.read()).toEqual(['b'])
  })

  test('a list read before a tap does not undo the tap', async () => {
    const { state, store, signIn } = setup([], ['a'])
    await signIn()
    state.beforeList = settle
    const reading = store.refresh()
    await Promise.resolve()
    store.toggle('b')
    await reading
    expect(store.read()).toEqual(['a', 'b'])
  })

  test('keeps the list on screen while the server is away', async () => {
    const { state, store, signIn } = setup([], ['a'])
    await signIn()
    state.listFails = true
    await store.refresh()
    expect(store.read()).toEqual(['a'])
  })
})
