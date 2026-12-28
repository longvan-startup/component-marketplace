'use client'

import { stripLocale } from '@marketplace/web-kit/i18n/config'
import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
import { useEffect } from 'react'

/**
 * Next.js leaves the scroll position alone when a link points at the page that
 * is already open, so a footer link looks dead. Header and footer links to the
 * current address go back to its top, or to the section the address names.
 */
export function SamePageScroll() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!link?.closest('[data-site-nav]') || link.target === '_blank') return
      const { origin, pathname, search, hash } = window.location
      const same =
        link.origin === origin &&
        stripLocale(link.pathname) === stripLocale(pathname) &&
        link.search === search &&
        link.hash === hash
      if (!same) return

      const behavior = prefersReducedMotion() ? 'instant' : 'smooth'
      const section = hash ? document.getElementById(hash.slice(1)) : null
      if (section) section.scrollIntoView({ behavior })
      else window.scrollTo({ top: 0, behavior })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
