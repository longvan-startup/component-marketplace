'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Bends each card back while the next one slides over it on a phone. The list
 * needs the class `card-deck-list`, and each `li` one `[data-deck-card]` wrapper:
 * only the wrapper is moved here, so the list can still animate its `li`.
 */
import type { RefObject } from 'react'
import './deck.css'
import { coveredPose, coveredShare, VIEW_DISTANCE } from './deck-math'

/* the same condition as deck.css; reduced motion never gets here */
const DECK = '(max-width: 767px) and (min-height: 560px)'

export function useCardDeck(listRef: RefObject<HTMLElement | null>): void {
  useGsapScope(listRef, ({ gsap, qa, scope }) => {
    const cards = qa<HTMLElement>('[data-deck-card]')
    const [first, second] = cards
    if (!first || !second) return
    const media = window.matchMedia(DECK)
    let frame = 0

    /* `offsetTop` of a stuck card moves with the scroll, so the stops are counted
       from the list: every row has the same height. */
    const step = () => (scope.offsetHeight + rowGap()) / cards.length
    const rowGap = () => Number.parseFloat(getComputedStyle(scope).rowGap) || 0
    const stop = () => Number.parseFloat(getComputedStyle(first.parentElement ?? first).top) || 0

    const render = () => {
      const size = step()
      const past = stop() - scope.getBoundingClientRect().top
      cards.forEach((card, index) => {
        /* nothing covers the last card */
        const share = index < cards.length - 1 ? coveredShare(past - index * size, size) : 0
        const pose = coveredPose(share)
        gsap.set(card, {
          y: pose.drop,
          scale: pose.scale,
          rotation: pose.rotate,
          rotationX: pose.lean,
          transformPerspective: size * VIEW_DISTANCE,
        })
      })
    }

    /* A card reached with the keyboard is scrolled to its stop, one frame later,
       because the browser first scrolls to the focused link by itself. */
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Element
      const index = cards.findIndex((card) => card.contains(target))
      if (index < 0 || !target.matches(':focus-visible')) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const start = window.scrollY + scope.getBoundingClientRect().top - stop()
        window.scrollTo({ top: start + index * step() })
      })
    }

    const release = () => {
      window.removeEventListener('scroll', render)
      scope.removeEventListener('focusin', onFocus)
      cancelAnimationFrame(frame)
    }
    const setup = () => {
      release()
      if (!media.matches) {
        gsap.set(cards, { clearProps: 'all' })
        return
      }
      render()
      window.addEventListener('scroll', render, { passive: true })
      scope.addEventListener('focusin', onFocus)
    }

    setup()
    media.addEventListener('change', setup)
    return () => {
      media.removeEventListener('change', setup)
      release()
    }
  })
}
