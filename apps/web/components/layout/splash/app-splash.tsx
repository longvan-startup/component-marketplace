'use client'

/**
 * First-visit app launch splash screen.
 *
 * Rendered hidden by default in SSR and revealed synchronously before first
 * paint by `SPLASH_INIT_SCRIPT` (via `html[data-splash="pending"]`) only on an
 * eligible first visit in the browser session. After the GSAP choreography
 * unveils the page — or immediately if dismissed with Escape/click — the node
 * unmounts cleanly so nothing stays over the interface.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { BRAND_NAME } from '../logo'
import { playSplash, type SplashTimeline } from './splash-motion'
import { clearSplashAttribute, isSplashPending, markSplashSeen } from './splash-state'

const BLOCKS = [
  { place: 'left-0 top-[0.9em]', color: 'bg-primary-light' },
  { place: 'left-[0.45em] top-[0.45em]', color: 'bg-primary' },
  { place: 'left-[0.9em] top-0', color: 'bg-primary-dark' },
] as const

const SHUTTER_COLUMNS = [0, 1, 2, 3, 4] as const
const HARD_FALLBACK_MS = 1650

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

  // Dismiss immediately if the pre-hydration script did not arm the splash,
  // or if Escape is pressed, or if the hard safety deadline elapses.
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
        blocks: qa<HTMLElement>('[data-splash-block]'),
        letters: qa<HTMLElement>('[data-splash-letter]'),
        aura: q<HTMLElement>('[data-splash-aura]'),
        track: q<HTMLElement>('[data-splash-track]'),
        status: q<HTMLElement>('[data-splash-status]'),
        stage: q<HTMLElement>('[data-splash-stage]'),
        shutters: qa<HTMLElement>('[data-splash-shutter]'),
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
      {/* Five vertical shutter panels part from the centre to unveil the page. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-5">
        {SHUTTER_COLUMNS.map((col) => (
          <div
            key={col}
            data-splash-shutter
            className="relative h-full w-full bg-background will-change-transform"
          >
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary/45" />
          </div>
        ))}
      </div>

      {/* Centered Luva UI brand stage */}
      <div
        data-splash-stage
        className="relative z-10 flex flex-col items-center gap-6 px-6 will-change-transform"
      >
        <div
          aria-hidden="true"
          data-splash-aura
          className="pointer-events-none absolute -inset-16 rounded-full bg-primary/15 blur-3xl will-change-transform"
        />

        <div className="relative flex items-center gap-[0.42em] text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          <span aria-hidden="true" className="relative block size-[1.6em] shrink-0">
            {BLOCKS.map((block) => (
              <span
                key={block.color}
                data-splash-block
                className={`absolute size-[0.7em] rounded-[0.2em] will-change-transform ${block.place} ${block.color}`}
              />
            ))}
          </span>
          <span className="sr-only">{BRAND_NAME}</span>
          <span aria-hidden="true" className="inline-flex overflow-hidden py-1">
            {letters.map((letter) => (
              <span
                key={letter.id}
                data-splash-letter
                className="inline-block whitespace-pre will-change-transform"
              >
                {letter.char}
              </span>
            ))}
          </span>
        </div>

        {/* Hairline loading rail + bilingual status copy */}
        <div className="relative flex w-44 flex-col items-center gap-3 sm:w-52">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
            <div
              data-splash-track
              className="h-full w-full origin-left bg-primary will-change-transform"
            />
          </div>
          <p data-splash-status className="text-xs font-medium tracking-wide text-muted-foreground">
            {m.splashStatus}
          </p>
        </div>
      </div>
    </div>
  )
}
