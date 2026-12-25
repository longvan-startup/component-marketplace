/** The app's favorites and joined groups, kept in SecureStore for guests. */
import * as SecureStore from 'expo-secure-store'

import { parseSavedSlugs, serializeSavedSlugs } from '../favorites-logic'
import { favoritesRemote, joinedRemote } from './remotes'
import { createSyncedSlugs, type SlugStorage } from './synced-slugs'

/** Storage can be unavailable; the choice still holds for this session. */
const secureList = (key: string): SlugStorage => ({
  read: () =>
    SecureStore.getItemAsync(key)
      .then(parseSavedSlugs)
      .catch(() => []),
  write: (slugs) => {
    void SecureStore.setItemAsync(key, serializeSavedSlugs(slugs)).catch(() => undefined)
  },
})

export const favoritesStore = createSyncedSlugs({
  storage: secureList('luva.mobile.favorites'),
  remote: favoritesRemote,
  newestFirst: true,
})

export const joinedStore = createSyncedSlugs({
  storage: secureList('luva.mobile.joined'),
  remote: joinedRemote,
})
