'use client'

/**
 * Saved catalog components: localStorage for guests, `/me/favorites` for a
 * signed-in user. The sync rules live in `../synced-slugs/synced-slugs.ts`.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { createSyncedSlugs } from '../synced-slugs/synced-slugs'
import { fetchFavoriteSlugs, setFavoriteSlug } from './favorites-api'

export const FAVORITES_STORAGE_KEY = 'luva-favorite-components'
const EMPTY_SLUGS: readonly string[] = []

export const favoritesStore = createSyncedSlugs({
  storageKey: FAVORITES_STORAGE_KEY,
  newestFirst: true,
  fetchSlugs: async () => (await fetchFavoriteSlugs()).slugs,
  saveSlug: setFavoriteSlug,
})

const getServerSnapshot = (): readonly string[] => EMPTY_SLUGS

/** Subscribes to the shared saved-components list. */
export function useFavorites() {
  const slugs = useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.read,
    getServerSnapshot,
  )
  const slugSet = useMemo(() => new Set(slugs), [slugs])
  const isFavorite = useCallback((slug: string) => slugSet.has(slug), [slugSet])

  return {
    slugs,
    slugSet,
    count: slugs.length,
    isFavorite,
    toggleFavorite: favoritesStore.toggle,
  }
}
