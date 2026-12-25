'use client'

/**
 * GSAP motion controller for WhyGrid: scroll-triggered blur-rise entrance,
 * and a card light that follows the mouse. Disabled automatically under
 * prefers-reduced-motion.
 */
import { type RefObject, useEffect, useRef } from 'react'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'

type Gsap = GsapScopeApi['gsap']

export function useWhyMotion(listRef: RefObject<HTMLOListElement | null>) {
  const gsapRef = useRef<Gsap | null>(null)

  useGsapScope(listRef, (api) => {
    gsapRef.current = api.gsap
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
