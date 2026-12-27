'use client'

import { BRAND_NAME } from '@marketplace/web-kit/brand/logo'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * First-visit Blueprint Diagonal launch splash screen. Armed before first paint
 * by `SPLASH_INIT_SCRIPT` once per session (skipped in `/runtime/*` iframes and
 * under `prefers-reduced-motion`). Uses only 4 GPU layers total (2 diagonal
 * halves, 1 single-layer 128px square blueprint grid, 1 brand lockup) so even
 * first-visit hydration stays locked at 60-120fps with zero stutter.
 */
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { playSplash, type SplashTimeline } from './splash-motion'
import { clearSplashAttribute, isSplashPending, markSplashSeen } from './splash-state'

const HARD_FALLBACK_MS = 2800

const BLOCK_RECTS = [
  { x: 2, y: 34, fill: 'var(--color-primary-light)' },
  { x: 18, y: 18, fill: 'var(--color-primary)' },
  { x: 34, y: 2, fill: 'var(--color-primary-dark)' },
] as const

/** Single-layer 128x128 square blueprint grid centered on viewport — 0 extra DOM nodes. */
const SQUARE_GRID_STYLE: CSSProperties = {
  backgroundImage: [
    'linear-gradient(to right, color-mix(in srgb, var(--color-primary) 24%, transparent) 1px, transparent 1px)',
    'linear-gradient(to bottom, color-mix(in srgb, var(--color-primary) 24%, transparent) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '128px 128px',
  backgroundPosition: '50% 50%',
  clipPath: 'inset(50% 50% 50% 50%)',
}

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
        halfA: q<HTMLElement>('[data-splash-half="a"]'),
        halfB: q<HTMLElement>('[data-splash-half="b"]'),
        grid: q<HTMLElement>('[data-splash-grid]'),
        center: q<HTMLElement>('[data-splash-center]'),
        strokes: qa<SVGElement>('[data-splash-stroke]'),
        fills: qa<SVGElement>('[data-splash-fill]'),
        word: q<HTMLElement>('[data-splash-word]'),
        status: q<HTMLElement>('[data-splash-status]'),
        targetWord: BRAND_NAME,
      },
      finish,
    )
  })

  if (dismissed) return null

  return (
    <div
      ref={scopeRef}
      role="status"
      aria-live="polite"
      aria-label={m.splashLabel}
      data-parity="off"
      className="app-splash fixed inset-0 z-[100] cursor-pointer select-none items-center justify-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        data-splash-half="a"
        style={{ clipPath: 'polygon(0 0, 100.6% 0, 0 100.6%)' }}
        className="pointer-events-none absolute inset-0 bg-background will-change-transform"
      />
      <div
        aria-hidden="true"
        data-splash-half="b"
        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        className="pointer-events-none absolute inset-0 bg-background will-change-transform"
      />

      <div
        aria-hidden="true"
        data-splash-grid=""
        style={SQUARE_GRID_STYLE}
        className="pointer-events-none absolute inset-0 z-10 opacity-0"
      />

      <div
        data-splash-center=""
        className="relative z-20 flex flex-col items-center gap-4 px-6 will-change-transform"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <svg
            aria-hidden="true"
            viewBox="0 0 60 60"
            className="size-12 shrink-0 overflow-visible sm:size-16"
          >
            {BLOCK_RECTS.map((b) => (
              <rect
                key={`s-${b.x}`}
                data-splash-stroke=""
                x={b.x}
                y={b.y}
                width="24"
                height="24"
                rx="6"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1.8"
                strokeDasharray="92"
                strokeDashoffset="92"
              />
            ))}
            {BLOCK_RECTS.map((b) => (
              <rect
                key={`f-${b.x}`}
                data-splash-fill=""
                x={b.x}
                y={b.y}
                width="24"
                height="24"
                rx="6"
                fill={b.fill}
                opacity="0"
              />
            ))}
          </svg>

          <span className="sr-only">{BRAND_NAME}</span>
          <span
            aria-hidden="true"
            data-splash-word=""
            className="font-mono text-4xl font-extrabold tracking-[0.06em] text-foreground opacity-0 will-change-transform sm:text-5xl"
          >
            {BRAND_NAME.toUpperCase()}
          </span>
        </div>

        <p
          data-splash-status=""
          className="rounded-md border border-border/80 bg-card/90 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase opacity-0"
        >
          {m.splashStatus}
        </p>
      </div>
    </div>
  )
}
