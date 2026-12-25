/** Keeps a browser sign-in between two runs, in the encrypted store of the phone. */
import * as SecureStore from 'expo-secure-store'

import type { CookieStorage } from '../../data/http/session-cookie'

const KEY = 'luva.session'

export const sessionStorage: CookieStorage = {
  read: () => SecureStore.getItemAsync(KEY),
  write: (cookie) =>
    cookie ? SecureStore.setItemAsync(KEY, cookie) : SecureStore.deleteItemAsync(KEY),
}
