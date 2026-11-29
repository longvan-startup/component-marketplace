/**
 * The languages of the web app. URLs carry no language: the choice is a cookie,
 * and proxy.ts rewrites each request to the matching `app/[lang]` route.
 */
export const LOCALES = ['vi', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'vi'

export const LOCALE_COOKIE = 'luva-locale'

/** One year, in seconds. */
export const LOCALE_COOKIE_AGE = 60 * 60 * 24 * 365

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/**
 * `usePathname` can report the rewritten path (`/en/login`) on the server and
 * the visible one (`/login`) in the browser. Compare routes through this.
 */
export function stripLocale(pathname: string): string {
  const [, first = '', ...rest] = pathname.split('/')
  return hasLocale(first) ? `/${rest.join('/')}` : pathname
}

/**
 * Demo iframes are sandboxed, so they send no cookie: the language goes in the
 * URL. Static files under public/ (they have an extension) are left alone.
 */
export function localizedDemoSrc(src: string, locale: Locale): string {
  return src.startsWith('/runtime/') && !src.includes('.') ? `/${locale}${src}` : src
}
