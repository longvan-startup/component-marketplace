import * as SecureStore from 'expo-secure-store'

import { parseSavedSlugs, serializeSavedSlugs } from './data/favorites-logic'

export { toggleSavedSlug } from './data/favorites-logic'

const FAVORITES_KEY = 'luva.mobile.favorites'

export async function loadSavedSlugs(): Promise<string[]> {
  try {
    return parseSavedSlugs(await SecureStore.getItemAsync(FAVORITES_KEY))
  } catch {
    return []
  }
}

export async function persistSavedSlugs(slugs: readonly string[]): Promise<void> {
  try {
    await SecureStore.setItemAsync(FAVORITES_KEY, serializeSavedSlugs(slugs))
  } catch {
    // SecureStore may be unavailable on web or restricted runtimes.
  }
}
