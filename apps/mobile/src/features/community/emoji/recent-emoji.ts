/** The emoji used last on this phone, newest first. */
import * as SecureStore from 'expo-secure-store'

const KEY = 'luva.mobile.recent-emoji'
const KEPT = 16

export async function loadRecentEmoji(): Promise<string[]> {
  const saved = await SecureStore.getItemAsync(KEY).catch(() => null)
  return saved ? saved.split(' ').filter(Boolean) : []
}

/** Storage can be unavailable; then the list is only shorter next time. */
export function saveRecentEmoji(recent: readonly string[], char: string): string[] {
  const next = [char, ...recent.filter((item) => item !== char)].slice(0, KEPT)
  void SecureStore.setItemAsync(KEY, next.join(' ')).catch(() => undefined)
  return next
}
