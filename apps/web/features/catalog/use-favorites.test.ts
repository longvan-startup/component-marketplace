import { afterEach, describe, expect, test } from 'bun:test'
import { FAVORITES_STORAGE_KEY, readFavoriteSlugs, toggleFavoriteSlug } from './use-favorites'

const origWindow = globalThis.window

afterEach(() => {
  if (origWindow === undefined) {
    // @ts-expect-error test cleanup
    delete globalThis.window
  } else {
    globalThis.window = origWindow
  }
})

describe('use-favorites store', () => {
  test('toggles, persists, deduplicates, and removes component slugs cleanly', () => {
    const store = new Map<string, string>()
    let events = 0
    globalThis.window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      dispatchEvent: () => {
        events += 1
        return true
      },
      addEventListener: () => {},
      removeEventListener: () => {},
    } as unknown as Window & typeof globalThis

    expect(readFavoriteSlugs()).toEqual([])
    expect(toggleFavoriteSlug('stone-skip')).toBe(true)
    expect(readFavoriteSlugs()).toEqual(['stone-skip'])
    expect(toggleFavoriteSlug('metallic-card')).toBe(true)
    expect(readFavoriteSlugs()).toEqual(['metallic-card', 'stone-skip'])
    expect(store.get(FAVORITES_STORAGE_KEY)).toBe('["metallic-card","stone-skip"]')

    expect(toggleFavoriteSlug('stone-skip')).toBe(false)
    expect(readFavoriteSlugs()).toEqual(['metallic-card'])
    expect(events).toBe(3)
  })
})
