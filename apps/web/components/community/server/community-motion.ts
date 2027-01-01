'use client'

import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'

/** Shared GSAP motion helpers for the Community Hub. */

type Gsap = GsapScopeApi['gsap']

export function formatShortDate(iso: string, locale: 'vi' | 'en'): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  // "21/12" keeps the Vietnamese line as short as the English "Dec 21".
  if (locale === 'vi') return `${d.getDate()}/${d.getMonth() + 1}`
  return new Intl.DateTimeFormat('en-US', { day: '2-digit', month: 'short' }).format(d)
}

/** The chosen face jumps up once, so a press is felt. */
export function animateReactionPop(gsap: Gsap | null, button: HTMLElement | null) {
  const face = button?.querySelector('[data-reaction-face]')
  if (!gsap || !face) return
  gsap.fromTo(
    face,
    { scale: 0.5, y: 3, rotate: -14 },
    { scale: 1, y: 0, rotate: 0, duration: 0.5, ease: 'back.out(3)', overwrite: 'auto' },
  )
}

export function animateTilePop(gsap: Gsap | null, tile: Element | null | undefined) {
  if (!gsap || !tile) return
  gsap.fromTo(
    tile,
    { scale: 0.7 },
    { scale: 1, duration: 0.5, ease: 'back.out(3)', overwrite: 'auto', clearProps: 'transform' },
  )
}

export function animateRowsEntrance(
  gsap: Gsap | null,
  root: HTMLElement | null,
  selector: string,
  startIndex = 0,
) {
  if (!gsap || !root) return
  const all = Array.from(root.querySelectorAll<HTMLElement>(selector))
  const nodes = startIndex > 0 ? all.slice(startIndex) : all
  if (!nodes.length) return
  gsap.fromTo(
    nodes,
    { opacity: 0, y: 8 },
    {
      opacity: 1,
      y: 0,
      duration: 0.34,
      stagger: 0.045,
      ease: 'power3.out',
      overwrite: 'auto',
      clearProps: 'transform',
    },
  )
}

export function observeFeedLoadMore(
  sentinel: Element | null,
  root: Element | null,
  onTrigger: () => void,
): () => void {
  if (!sentinel || typeof IntersectionObserver === 'undefined') return () => {}
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) onTrigger()
    },
    { root, rootMargin: '180px 0px' },
  )
  io.observe(sentinel)
  return () => io.disconnect()
}
