/**
 * Chooses the language of each request. URLs stay without a language: the saved
 * cookie picks the `app/[lang]` route that is rendered. A URL that does start
 * with a language (a shared `/en/...` link) saves that choice and redirects to
 * the plain URL. Demo iframes keep the prefix, because they send no cookie.
 */

import {
  DEFAULT_LOCALE,
  hasLocale,
  LOCALE_COOKIE,
  LOCALE_COOKIE_AGE,
} from '@marketplace/web-kit/i18n/config'
import { type NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const [, first = '', second = ''] = url.pathname.split('/')

  if (hasLocale(first)) {
    if (second === 'runtime') return NextResponse.next()
    url.pathname = url.pathname.slice(first.length + 1) || '/'
    const response = NextResponse.redirect(url)
    response.cookies.set(LOCALE_COOKIE, first, {
      path: '/',
      maxAge: LOCALE_COOKIE_AGE,
      sameSite: 'lax',
    })
    return response
  }

  const saved = request.cookies.get(LOCALE_COOKIE)?.value ?? ''
  const locale = hasLocale(saved) ? saved : DEFAULT_LOCALE
  url.pathname = `/${locale}${url.pathname === '/' ? '' : url.pathname}`
  return NextResponse.rewrite(url)
}

/* Skips the API, Next internals and files (anything with an extension). */
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] }
