'use client'

/**
 * First-visit app launch splash screen.
 *
 * Armed synchronously before first paint by `SPLASH_INIT_SCRIPT` only on an
 * eligible first visit in the browser session (never in `/runtime/*` iframes or
 * under `prefers-reduced-motion: reduce`). Plays a 4-act 3D + optical portal
 * GSAP choreography and unmounts completely once the page is unveiled — or at
 * once when dismissed with Escape or a click/tap.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { BRAND_NAME } from '../logo'
import { playSplash, type SplashTimeline } from './splash-motion'
import { SplashPortal } from './splash-portal'
import { clearSplashAttribute, isSplashPending, markSplashSeen } from './splash-state'

const BLOCKS = [
  { place: 'left-0 top-[0.9em]', color: 'bg-primary-light' },
  { place: 'left-[0.45em] top-[0.45em]', color: 'bg-primary' },
  { place: 'left-[0.9em] top-0', color: 'bg-primary-dark' },
] as const

const INDICATOR_DOTS = ['bg-primary-light', 'bg-primary', 'bg-primary-dark'] as const
const HARD_FALLBACK_MS = 2600

export function AppSplash() {
  const m = useMessages().layout
  const scopeRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<SplashTimeline | null>(null)
  const finishedRef = useRef(false)
  const [dismissed, setDismissed] = useState(false)

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearSplashAttribute()
    setDismissed(true)
  }, [])

  useEffect(() => {
    if (!isSplashPending()) {
      finish()
      return
    }
    markSplashSeen()
    const timer = window.setTimeout(finish, HARD_FALLBACK_MS)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        timelineRef.current?.progress(1)
        finish()
      }
    }
    const onPointerDown = () => {
      timelineRef.current?.progress(1)
      finish()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [finish])

  useGsapScope(scopeRef, ({ gsap, q, qa }) => {
    if (!isSplashPending()) return
    timelineRef.current = playSplash(
      gsap,
      {
        tiles: qa<HTMLElement>('[data-splash-tile]'),
        ring: q<SVGElement>('[data-splash-ring]'),
        hole: q<SVGElement>('[data-splash-hole]'),
        rim: q<SVGElement>('[data-splash-rim]'),
        mark: q<HTMLElement>('[data-splash-mark]'),
        blocks: qa<HTMLElement>('[data-splash-block]'),
        sheens: qa<HTMLElement>('[data-splash-sheen]'),
        letters: qa<HTMLElement>('[data-splash-letter]'),
        aura: q<HTMLElement>('[data-splash-aura]'),
        capsule: q<HTMLElement>('[data-splash-capsule]'),
        dots: qa<HTMLElement>('[data-splash-dot]'),
        track: q<HTMLElement>('[data-splash-track]'),
        wordWrap: q<HTMLElement>('[data-splash-word]'),
      },
      finish,
    )
  })

  if (dismissed) return null

  const letters = Array.from(BRAND_NAME, (char, index) => ({
    char,
    id: `${index}-${char}`,
  }))

  return (
    <div
      ref={scopeRef}
      role="status"
      aria-live="polite"
      aria-label={m.splashLabel}
      data-parity="off"
      className="app-splash fixed inset-0 z-[100] cursor-pointer select-none items-center justify-center overflow-hidden"
    >
      <SplashPortal />

      {/* Monumental 3D Luva UI brand centerpiece */}
      <div className="relative z-20 flex flex-col items-center gap-7 px-6 [perspective:1000px]">
        <div
          aria-hidden="true"
          data-splash-aura
          className="pointer-events-none absolute -inset-24 rounded-full bg-primary/18 blur-3xl will-change-transform"
        />

        <div className="relative flex items-center gap-[0.42em] text-5xl font-bold tracking-tighter text-foreground sm:text-7xl">
          {/* 3-block brand mark flying in 3D, each block carrying its own glass sheen */}
          <span
            aria-hidden="true"
            data-splash-mark
            className="relative block size-[1.6em] shrink-0 [transform-style:preserve-3d]"
          >
            {BLOCKS.map((block) => (
              <span
                key={block.color}
                data-splash-block
                className={`absolute size-[0.7em] overflow-hidden rounded-[0.2em] shadow-lg shadow-primary/20 will-change-transform ${block.place} ${block.color}`}
              >
                <span
                  data-splash-sheen
                  className="pointer-events-none absolute inset-y-0 -left-full w-full -skew-x-24 bg-gradient-to-r from-transparent via-white/65 to-transparent opacity-0 will-change-transform"
                />
              </span>
            ))}
          </span>

          <span className="sr-only">{BRAND_NAME}</span>
          <span
            aria-hidden="true"
            data-splash-word
            className="inline-flex overflow-hidden py-1.5 [perspective:800px]"
          >
            {letters.map((letter) => (
              <span
                key={letter.id}
                data-splash-letter
                className="inline-block whitespace-pre text-[color:color-mix(in_srgb,var(--color-primary)_var(--tint,0%),var(--color-foreground))] will-change-transform"
              >
                {letter.char}
              </span>
            ))}
          </span>
        </div>

        {/* Single glassmorphic architectural capsule (R-10 accent cap) */}
        <div
          data-splash-capsule
          className="relative flex flex-col items-center gap-3 rounded-2xl border border-border/80 bg-card/75 px-5 py-3 shadow-sm backdrop-blur-md will-change-transform"
        >
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-flex items-center gap-1">
              {INDICATOR_DOTS.map((color) => (
                <span
                  key={color}
                  data-splash-dot
                  className={`block size-1.5 rounded-[2px] will-change-transform ${color}`}
                />
              ))}
            </span>
            <p className="whitespace-nowrap text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
              {m.splashStatus}
            </p>
          </div>
          <div className="h-[2px] w-48 overflow-hidden rounded-full bg-border sm:w-56">
            <div
              data-splash-track
              className="h-full w-full origin-center bg-primary will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
