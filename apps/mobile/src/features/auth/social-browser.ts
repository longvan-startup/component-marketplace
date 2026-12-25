/**
 * Opens the provider page in the system browser and waits for the link back:
 * Google refuses to sign in inside a web view of an app.
 */
import { isRunningInExpoGo } from 'expo'
import Constants from 'expo-constants'
import { openAuthSessionAsync } from 'expo-web-browser'
import { Platform } from 'react-native'

import { holdReturnedSession } from '../../data/http/session-cookie'

/* iOS hands any scheme back to the app that opened the page. Android needs an app
   that owns the scheme, and Expo Go does not own luva://; the API accepts the
   address of Expo Go only in development. */
export const SIGNED_IN_URL =
  Platform.OS === 'android' && isRunningInExpoGo()
    ? `exp://${Constants.expoConfig?.hostUri}/--/signed-in`
    : 'luva://signed-in'

export async function signInInBrowser(page: string): Promise<'done' | 'failed' | 'closed'> {
  const result = await openAuthSessionAsync(page, SIGNED_IN_URL)
  if (result.type !== 'success') return 'closed'
  return holdReturnedSession(result.url) ? 'done' : 'failed'
}
