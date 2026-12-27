'use client'

import { prefersReducedMotion, tweenTo, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * "404" as three blocks in a tray, in the logo colours (light, primary, dark).
 * On arrival the fours drop in and the zero falls through its gap and lands
 * leaning on the tray. Drag it back (or press it) and it clicks into place; the
 * fours give a small knock as it lands. Under reduced motion every move is
 * instant and nothing plays on arrival.
 */
import { useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { fallenPose, useTileDrag } from './use-tile-drag'

const SIZE = 'h-28 w-20 sm:h-44 sm:w-32 xl:h-52 xl:w-38'
const TILE = `${SIZE} flex select-none items-center justify-center rounded-[1.25rem] text-6xl font-bold sm:rounded-[1.75rem] sm:text-8xl xl:text-9xl`
/* each block has a solid lower edge in a darker mix of its own colour, so it
   reads as a thick block rather than a flat card */
const LIGHT =
  'bg-primary-light text-stage shadow-[0_6px_0_color-mix(in_oklab,var(--color-primary-light)_65%,var(--color-stage))]'
const MAIN =
  'bg-primary text-primary-foreground shadow-[0_6px_0_color-mix(in_oklab,var(--color-primary)_62%,var(--color-stage))]'
const DARK =
  'bg-primary-dark text-primary-foreground shadow-[0_6px_0_color-mix(in_oklab,var(--color-primary-dark)_60%,var(--color-stage))]'

export function MissingTiles() {
  const m = useMessages().common
  const scopeRef = useRef<HTMLDivElement>(null)
  const zeroRef = useRef<HTMLButtonElement>(null)
  const [fixed, setFixed] = useState(false)

  function onPlace(next: boolean) {
    setFixed(next)
    if (!next || prefersReducedMotion()) return
    for (const four of scopeRef.current?.querySelectorAll('[data-four]') ?? []) {
      tweenTo(four, {
        keyframes: [
          { y: 4, duration: 0.07 },
          { y: 0, duration: 0.4, ease: 'back.out(4)' },
        ],
        delay: 0.16,
      })
    }
  }

  const drag = useTileDrag(zeroRef, fixed, onPlace)

  useGsapScope(scopeRef, ({ gsap, q, qa }) => {
    const zero = q<HTMLElement>('[data-zero]')
    if (!zero) return
    gsap
      .timeline({ delay: 0.15 })
      .from(qa('[data-four]'), {
        y: -90,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
        stagger: 0.09,
      })
      .fromTo(
        zero,
        { x: 0, y: -160, rotation: -6, opacity: 0 },
        { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.36, ease: 'power2.in' },
        '-=0.2',
      )
      .to(zero, { ...fallenPose(zero), duration: 0.85, ease: 'bounce.out' })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col items-center gap-2">
      {/* the bottom padding is where the fallen zero lies */}
      <div className="pb-28 sm:pb-40 xl:pb-48">
        <div className="flex gap-2.5 rounded-[1.75rem] border border-border bg-card p-2.5 pb-3.5 sm:gap-3.5 sm:rounded-[2.25rem] sm:p-3.5 sm:pb-5">
          <span data-four aria-hidden="true" className={`${TILE} ${LIGHT}`}>
            4
          </span>
          <span className="relative">
            <span
              aria-hidden="true"
              className={`block ${SIZE} rounded-[1.25rem] border-2 border-dashed sm:rounded-[1.75rem] ${
                fixed ? 'border-transparent' : 'border-primary/45 bg-muted'
              }`}
            />
            <button
              ref={zeroRef}
              type="button"
              data-zero
              aria-label={fixed ? m.takeTileOut : m.putTileBack}
              style={{ transform: 'translate(45%, 92%) rotate(16deg)' }}
              className={`${TILE} ${MAIN} absolute inset-0 z-10 cursor-grab touch-none will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background active:cursor-grabbing`}
              {...drag}
            >
              0
            </button>
          </span>
          <span data-four aria-hidden="true" className={`${TILE} ${DARK}`}>
            4
          </span>
        </div>
      </div>
      <p aria-live="polite" className="whitespace-nowrap text-sm text-muted-foreground">
        {fixed ? m.tileDone : m.tileHint}
      </p>
    </div>
  )
}
