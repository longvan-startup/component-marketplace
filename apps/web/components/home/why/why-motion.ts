'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * GSAP motion controller for WhyGrid: scroll-triggered blur-rise entrance,
 * mouse-following violet card light, and looping micro-choreography inside
 * each card's WhyStage. Disabled automatically under prefers-reduced-motion.
 */
import { type RefObject, useEffect, useRef } from 'react'

type Gsap = GsapScopeApi['gsap']

function playStageLoops({ gsap, q, scope }: GsapScopeApi) {
  const anims: gsap.core.Animation[] = []
  const packet = q('[data-why-packet]')
  const dest = q('[data-why-dest]')
  if (packet && dest) {
    anims.push(
      gsap
        .timeline({ repeat: -1, repeatDelay: 0.65 })
        .fromTo(
          packet,
          { x: -46, y: 0, scale: 0.72, opacity: 0 },
          { x: -12, y: -12, scale: 1, opacity: 1, duration: 0.45, ease: 'power2.out' },
        )
        .to(packet, { x: 46, y: 0, scale: 0.86, duration: 0.6, ease: 'power2.inOut' })
        .to(
          dest,
          {
            scale: 1.08,
            borderColor: 'var(--color-primary)',
            duration: 0.22,
            yoyo: true,
            repeat: 1,
          },
          '-=0.12',
        )
        .to(packet, { opacity: 0, scale: 0.6, duration: 0.25 }),
    )
  }

  const path = q('[data-why-path]')
  const cube = q('[data-why-cube]')
  const ghost = q('[data-why-ghost]')
  if (path && cube && ghost) {
    anims.push(
      gsap
        .timeline({ repeat: -1, repeatDelay: 0.55 })
        .fromTo(
          path,
          { strokeDashoffset: 195 },
          { strokeDashoffset: 0, duration: 1.25, ease: 'power2.inOut' },
          0,
        )
        .fromTo(
          cube,
          { x: 0, y: 0, rotation: -12, opacity: 1 },
          { x: 148, y: -44, rotation: 16, duration: 1.25, ease: 'power2.inOut' },
          0,
        )
        .fromTo(
          ghost,
          { x: 0, y: 0, opacity: 0 },
          { x: 126, y: -38, opacity: 0.45, duration: 1.25, ease: 'power2.inOut' },
          0.08,
        )
        .to([cube, ghost], { opacity: 0.2, duration: 0.35 }),
    )
  }

  const scan = q('[data-why-scan]')
  const lang = q('[data-why-lang]')
  if (scan) {
    anims.push(
      gsap.fromTo(
        scan,
        { x: -24 },
        { x: 24, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' },
      ),
    )
  }
  if (lang) {
    anims.push(
      gsap
        .timeline({ repeat: -1, repeatDelay: 0.9 })
        .to(lang, { x: 24, duration: 0.4, ease: 'back.out(1.7)' }, 0.6)
        .to(lang, { x: 0, duration: 0.4, ease: 'back.out(1.7)' }, 2.1),
    )
  }
  return observeMotion(scope, anims)
}

export function useWhyMotion(listRef: RefObject<HTMLOListElement | null>) {
  const gsapRef = useRef<Gsap | null>(null)

  useGsapScope(listRef, (api) => {
    gsapRef.current = api.gsap
    return playStageLoops(api)
  })

  useEffect(() => {
    const list = listRef.current
    const gsap = gsapRef.current
    if (!list || !gsap) return
    const cards = Array.from(list.children) as HTMLElement[]

    const hide = () => {
      gsap.killTweensOf(cards)
      gsap.set(cards, { y: 28, opacity: 0, filter: 'blur(6px)' })
    }
    const reveal = () => {
      gsap.killTweensOf(cards)
      gsap.to(cards, {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(cards, { clearProps: 'filter' })
        },
      })
    }

    let shown = false
    hide()
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        /* on phones the list is taller than the screen, so 30% of the screen is enough */
        const screen = entry.rootBounds?.height ?? window.innerHeight
        const needed = 0.3 * Math.min(entry.boundingClientRect.height, screen)
        if (!shown && entry.intersectionRect.height >= needed) {
          shown = true
          reveal()
        } else if (shown && entry.intersectionRatio === 0) {
          shown = false
          hide()
        }
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3] },
    )
    onScreen.observe(list)

    const cleanups = cards.map((card) => {
      const light = card.querySelector<HTMLElement>('[data-light]')
      if (!light) return () => {}
      const move = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
        card.style.setProperty('--my', `${event.clientY - rect.top}px`)
      }
      const enter = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        move(event)
        gsap.to(light, { opacity: 1, duration: 0.25, overwrite: 'auto' })
      }
      const leave = () => gsap.to(light, { opacity: 0, duration: 0.4, overwrite: 'auto' })
      card.addEventListener('pointerenter', enter)
      card.addEventListener('pointermove', move)
      card.addEventListener('pointerleave', leave)
      return () => {
        card.removeEventListener('pointerenter', enter)
        card.removeEventListener('pointermove', move)
        card.removeEventListener('pointerleave', leave)
      }
    })

    return () => {
      onScreen.disconnect()
      for (const cleanup of cleanups) cleanup()
      gsap.killTweensOf(cards)
    }
  }, [listRef])
}
