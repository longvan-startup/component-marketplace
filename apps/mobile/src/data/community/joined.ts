/** The component groups pinned to the rail, kept between launches. */
import * as SecureStore from 'expo-secure-store'

import { parseSavedSlugs, serializeSavedSlugs } from '../favorites-logic'

const KEY = 'luva.mobile.joined'

export const loadJoined = (): Promise<string[]> =>
  SecureStore.getItemAsync(KEY)
    .then(parseSavedSlugs)
    .catch(() => [])

/** Storage can be unavailable; the choice still holds for this session. */
export function saveJoined(slugs: readonly string[]): void {
  void SecureStore.setItemAsync(KEY, serializeSavedSlugs(slugs)).catch(() => undefined)
}
