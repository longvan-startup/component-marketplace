/**
 * Chooses the language of each request, for the `proxy.ts` of every web app.
 * URLs stay without a language: the saved cookie picks the `app/[lang]` route
 * that is rendered. A URL that does start with a language (a shared `/en/...`
 * link) saves that choice and redirects to the plain URL.
 */

import { type NextRequest, NextResponse } from 'next/server'
import { DEFAULT_LOCALE, hasLocale, LOCALE_COOKIE, LOCALE_COOKIE_AGE } from './config'

/**
 * @param request - The incoming request.
 * @param prefixedSegment - A first path segment whose pages keep the language in their URL.
 * @returns A rewrite to the language's route, or a redirect that drops the prefix.
 */
export function localeProxy(request: NextRequest, prefixedSegment?: string): NextResponse {
  const url = request.nextUrl.clone()
  const [, first = '', second = ''] = url.pathname.split('/')

  if (hasLocale(first)) {
    if (prefixedSegment && second === prefixedSegment) return NextResponse.next()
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
