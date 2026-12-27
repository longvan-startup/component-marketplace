'use client'

import { prefersReducedMotion, tweenTo } from '@marketplace/web-kit/lib/gsap'
/**
 * Shared GSAP spring open/close + staggered row entrance for Navbar dropdowns
 * (`NavAuth` and `UserMenu`). Respects `prefers-reduced-motion` through
 * `lib/gsap.ts` (`tweenTo` / `prefersReducedMotion`).
 */
import { type RefObject, useEffect, useRef } from 'react'

export function useDropdownMotion(open: boolean, menuRef: RefObject<HTMLDivElement | null>): void {
  const firstRender = useRef(true)

  useEffect(() => {
    const menu = menuRef.current
    if (!menu) return

    if (firstRender.current) {
      firstRender.current = false
      if (!open) {
        menu.style.visibility = 'hidden'
        menu.style.opacity = '0'
      }
      return
    }

    const items = Array.from(menu.querySelectorAll<HTMLElement>('[data-dd-item]'))

    if (open) {
      if (prefersReducedMotion()) {
        menu.style.visibility = 'visible'
        menu.style.opacity = '1'
        menu.style.transform = ''
        for (const item of items) {
          item.style.opacity = '1'
          item.style.transform = ''
        }
        return
      }
      // Pre-hide panel and rows synchronously before revealing visibility so
      // delayed stagger tweens never flash rows at opacity:1 first.
      menu.style.opacity = '0'
      menu.style.transform = 'translate3d(0, -6px, 0) scale(0.97)'
      for (const item of items) {
        item.style.opacity = '0'
        item.style.transform = 'translate3d(0, 4px, 0)'
      }
      menu.style.visibility = 'visible'
      tweenTo(menu, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.2,
        ease: 'power3.out',
      })
      items.forEach((item, index) => {
        tweenTo(item, {
          opacity: 1,
          y: 0,
          duration: 0.18,
          delay: 0.02 + index * 0.022,
          ease: 'power2.out',
        })
      })
      return
    }

    if (prefersReducedMotion()) {
      menu.style.opacity = '0'
      menu.style.visibility = 'hidden'
      return
    }

    tweenTo(menu, {
      opacity: 0,
      y: -5,
      scale: 0.96,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: () => {
        if (menuRef.current) menuRef.current.style.visibility = 'hidden'
      },
    })
  }, [open, menuRef])
}
