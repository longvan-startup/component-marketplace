import { EN_MESSAGES } from './en'
import { type TranslationKey, VI_MESSAGES } from './vi'

export type Locale = 'vi' | 'en'
export type { TranslationKey }

export const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = {
  vi: VI_MESSAGES,
  en: EN_MESSAGES,
}

export function translate(locale: Locale, key: TranslationKey): string {
  return DICTIONARIES[locale][key]
}
