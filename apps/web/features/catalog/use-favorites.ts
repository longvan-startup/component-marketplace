'use client'

/**
 * Shared client-side Favorites store for catalog components. Persists saved
 * slugs in localStorage for guests and syncs optimistically to `/me/favorites`
 * for authenticated sessions via `useSyncExternalStore`.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { fetchFavoriteSlugs, setFavoriteSlug } from './favorites-api'

export const FAVORITES_STORAGE_KEY = 'luva-favorite-components'
const CHANGE_EVENT = 'luva:favorites-change'
const EMPTY_SLUGS: readonly string[] = []

let cachedRaw: string | null = null
let cachedSlugs: readonly string[] = EMPTY_SLUGS
let serverSyncEnabled = false

/** Switches between guest localStorage mode and authenticated server sync. */
export function setFavoritesServerSync(enabled: boolean): void {
  serverSyncEnabled = enabled
}

/** Loads the authenticated user's favorite slugs from `/me/favorites`. */
export async function hydrateFavoritesFromServer(): Promise<readonly string[]> {
  const res = await fetchFavoriteSlugs()
  writeFavoriteSlugs(res.slugs)
  return res.slugs
}

/** Reads the current list of favorited component slugs from localStorage. */
export function readFavoriteSlugs(): readonly string[] {
  if (typeof window === 'undefined') return EMPTY_SLUGS
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (raw === cachedRaw) return cachedSlugs
    cachedRaw = raw
    if (!raw) {
      cachedSlugs = EMPTY_SLUGS
      return cachedSlugs
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      cachedSlugs = EMPTY_SLUGS
      return cachedSlugs
    }
    const unique = Array.from(
      new Set(parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)),
    )
    cachedSlugs = unique
    return cachedSlugs
  } catch {
    return EMPTY_SLUGS
  }
}

function writeFavoriteSlugs(next: readonly string[]): void {
  if (typeof window === 'undefined') return
  const raw = JSON.stringify(next)
  cachedRaw = raw
  cachedSlugs = next
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, raw)
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Toggles a component slug in the user's saved favorites list and returns the new state. */
export function toggleFavoriteSlug(slug: string): boolean {
  const current = readFavoriteSlugs()
  const exists = current.includes(slug)
  const favorited = !exists
  const next = exists ? current.filter((item) => item !== slug) : [slug, ...current]
  writeFavoriteSlugs(next)

  if (serverSyncEnabled) {
    void setFavoriteSlug(slug, favorited).catch(() => {
      writeFavoriteSlugs(current)
    })
  }
  return favorited
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === FAVORITES_STORAGE_KEY) callback()
  }
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', onStorage)
  }
}

const getServerSnapshot = (): readonly string[] => EMPTY_SLUGS

/** Subscribes to the shared saved-components list. */
export function useFavorites() {
  const slugs = useSyncExternalStore(subscribe, readFavoriteSlugs, getServerSnapshot)
  const slugSet = useMemo(() => new Set(slugs), [slugs])
  const isFavorite = useCallback((slug: string) => slugSet.has(slug), [slugSet])
  const toggleFavorite = useCallback((slug: string) => toggleFavoriteSlug(slug), [])

  return {
    slugs,
    slugSet,
    count: slugs.length,
    isFavorite,
    toggleFavorite,
  }
}
