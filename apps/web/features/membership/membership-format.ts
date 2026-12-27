import type { Locale } from '@marketplace/web-kit/i18n/config'

/** A plan date as a short day in the reader's language, e.g. "7 thg 1, 2027". */
export function formatPlanDay(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
  })
}
