import type { Locale } from '../../i18n/dictionary'

/** A date as a short day in the reader's language, e.g. "7 thg 1, 2027". */
export function formatDay(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
  })
}
