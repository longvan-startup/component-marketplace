import { localeProxy } from '@marketplace/web-kit/i18n/proxy'
import type { NextRequest } from 'next/server'

/** Picks the language route. */
export function proxy(request: NextRequest) {
  return localeProxy(request)
}

/* Skips the API, Next internals and files (anything with an extension). */
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] }
