/**
 * Changes the language in place. The router re-reads the current page (the proxy
 * now renders the other language) and React updates the screen without loading
 * the document again. A view transition holds the old page until the new one is
 * ready, then cross-fades; the scroll position stays.
 */
import { prefersReducedMotion } from '../lib/gsap'
import type { Locale } from './config'

/** Give up holding the old page after this long (slow network). */
const TIMEOUT_MS = 3000

let pending: { locale: Locale; done: () => void } | null = null

/** LocaleProvider reports here once the page in `locale` is on screen. */
export function localeShown(locale: Locale): void {
  if (pending?.locale === locale) pending.done()
}

export function switchLanguage(next: Locale, refresh: () => void): void {
  const scroll = window.scrollY
  const update = () =>
    new Promise<void>((resolve) => {
      const finish = () => {
        window.clearTimeout(timer)
        pending = null
        // The router scrolls to the top when the language segment changes; undo it
        // after that has happened. (Animation frames are paused here.)
        window.setTimeout(() => {
          window.scrollTo({ top: scroll, behavior: 'instant' })
          resolve()
        })
      }
      const timer = window.setTimeout(finish, TIMEOUT_MS)
      pending = { locale: next, done: finish }
      refresh()
    })

  if (!document.startViewTransition || prefersReducedMotion()) {
    void update()
    return
  }
  document.startViewTransition(update)
}
