/** Theme, language and music choices, kept between launches. */
import * as SecureStore from 'expo-secure-store'

import type { Locale } from '../i18n/dictionary'
import type { ThemePreference } from '../theme/tokens'
import { DEFAULT_VOLUME, parseVolume } from './audio/music-volume'

const KEYS = {
  theme: 'luva.theme',
  locale: 'luva.locale',
  music: 'luva.ambient',
  volume: 'luva.ambient.volume',
} as const

export interface Preferences {
  theme: ThemePreference
  locale: Locale
  music: boolean
  volume: number
}
export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  locale: 'vi',
  music: true,
  volume: DEFAULT_VOLUME,
}

const read = (key: string) => SecureStore.getItemAsync(key).catch(() => null)

export async function loadPreferences(): Promise<Preferences> {
  const [theme, locale, music, volume] = await Promise.all([
    read(KEYS.theme),
    read(KEYS.locale),
    read(KEYS.music),
    read(KEYS.volume),
  ])
  return {
    theme: theme === 'light' || theme === 'dark' ? theme : DEFAULT_PREFERENCES.theme,
    locale: locale === 'en' || locale === 'vi' ? locale : DEFAULT_PREFERENCES.locale,
    music: music !== 'off',
    volume: parseVolume(volume),
  }
}

/** Storage can be unavailable; the choice still holds for this session. */
export function savePreference(key: keyof typeof KEYS, value: string): void {
  void SecureStore.setItemAsync(KEYS[key], value).catch(() => undefined)
}
