/** Short dates, times and initials of the community pages. */
import type { Locale } from '../../../i18n/dictionary'

const tag = (locale: Locale) => (locale === 'vi' ? 'vi-VN' : 'en-US')

function format(iso: string, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  /* Hermes drops the leading zero that '2-digit' asks for */
  return date.toLocaleString(tag(locale), options).replace(/(^|\D)(\d)(?!\d)/, '$10$2')
}

/** "21/12" in Vietnamese, "Dec 21" in English. */
export function shortDate(iso: string, locale: Locale): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (locale === 'vi') return `${date.getDate()}/${date.getMonth() + 1}`
  return date.toLocaleString('en-US', { day: 'numeric', month: 'short' })
}

export const shortTime = (iso: string, locale: Locale) =>
  format(iso, locale, { hour: '2-digit', minute: '2-digit' })

/** Two letters for a component slug; threads without one belong to Luva UI. */
export function slugInitials(slug: string | null): string {
  return slug ? monogram(slug) : 'LU'
}

/** First letters of the first two words, or the first two letters of a single word. */
export function monogram(name: string): string {
  const [first = '', second] = name.trim().split(/[\s-]+/)
  return (second ? `${first[0]}${second[0]}` : first.slice(0, 2)).toUpperCase()
}

/** First letters of the first and last name. */
export function personInitials(name: string): string {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? 'L'}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`.toUpperCase()
}
