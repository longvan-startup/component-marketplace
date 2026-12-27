'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
import type { RefObject } from 'react'

/* The entrance shared by the account pages: every `[data-profile-rise]` part
   rises out of a soft blur in turn, and every `[data-profile-ring]` keeps
   turning (paused off screen). Parts carry `motion-safe:opacity-0`, so with
   reduced motion, where GSAP never starts, they are simply there. */
export function useAccountMotion(rootRef: RefObject<HTMLElement | null>) {
  useGsapScope(rootRef, ({ gsap, qa, scope }) => {
    gsap.fromTo(
      qa('[data-profile-rise]'),
      { y: 24, opacity: 0, filter: 'blur(6px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'filter',
      },
    )
    const ring = gsap.to(qa('[data-profile-ring]'), {
      rotation: 360,
      duration: 6,
      ease: 'none',
      repeat: -1,
    })
    return observeMotion(scope, [ring])
  })
}
