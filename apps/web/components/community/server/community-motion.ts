'use client'

import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'
/** Shared GSAP tactile microinteraction helpers for the Community Hub. */
import type { PointerEvent, RefObject } from 'react'

type Gsap = GsapScopeApi['gsap']

export function formatShortDate(iso: string, locale: 'vi' | 'en'): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
        day: '2-digit',
        month: 'short',
      }).format(d)
}

export function slugInitials(slug: string | null): string {
  if (!slug) return 'LU'
  const parts = slug.split('-').filter(Boolean)
  return (parts.length >= 2 ? `${parts[0]?.[0]}${parts[1]?.[0]}` : slug.slice(0, 2)).toUpperCase()
}

export function trackCardSpotlight(
  ref: RefObject<HTMLElement | null>,
  e: PointerEvent<HTMLElement>,
) {
  if (e.pointerType === 'touch' || !ref.current) return
  const rect = ref.current.getBoundingClientRect()
  ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

export function animateUpvotePop(gsap: Gsap | null, el: HTMLButtonElement) {
  if (!gsap) return
  gsap.fromTo(
    el,
    { scale: 0.86 },
    { scale: 1, duration: 0.34, ease: 'back.out(2.8)', overwrite: 'auto' },
  )
  const icon = el.querySelector('svg')
  if (icon) {
    gsap.fromTo(
      icon,
      { y: 2 },
      { y: -3, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' },
    )
  }
}

export function animateSpringPop(gsap: Gsap | null, el: HTMLElement) {
  gsap?.fromTo(
    el,
    { scale: 0.88 },
    { scale: 1, duration: 0.3, ease: 'back.out(2.4)', overwrite: 'auto' },
  )
}

export function animateCardsEntrance(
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
    { opacity: 0, y: 14, scale: 0.985 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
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

export function animateServerJoin(
  gsap: Gsap | null,
  rail: HTMLElement | null,
  slugs: readonly string[],
) {
  if (!gsap || !rail || slugs.length === 0) return
  for (const slug of slugs) {
    const node = rail.querySelector<HTMLElement>(`[data-server-slug="${slug}"]`)
    if (node) {
      gsap.fromTo(
        node,
        { scale: 0.35, x: -14, opacity: 0 },
        {
          scale: 1,
          x: 0,
          opacity: 1,
          duration: 0.44,
          ease: 'back.out(2.3)',
          clearProps: 'transform',
        },
      )
    }
  }
}
