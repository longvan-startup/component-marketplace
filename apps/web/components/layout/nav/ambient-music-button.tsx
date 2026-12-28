'use client'

import { tweenTo, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * Compact inline equalizer button inside the Navbar utility pill. Renders 3
 * animated GSAP sound-wave columns while ambient audio plays (paused when
 * offscreen or hidden via observeMotion), and settles them into a balanced
 * silhouette with a mask-carved diagonal slash when muted.
 */
import { useEffect, useId, useRef } from 'react'
import { useAmbient } from '../../../features/audio/ambient-context'
import { useMessages } from '../../../i18n/client'

const EQ_BARS = [
  { id: 'left', x: 4.6, y: 5.5, height: 11 },
  { id: 'mid', x: 8.9, y: 2.8, height: 13.7 },
  { id: 'right', x: 13.2, y: 7, height: 9.5 },
] as const

export function AmbientMusicButton({
  className = '',
  onPress,
}: {
  className?: string
  onPress: () => void
}) {
  const m = useMessages().layout
  const { enabled, playing, loading, suspended } = useAmbient()
  const maskId = `ambient-mute-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  const btnRef = useRef<HTMLButtonElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const isPlaying = playing && !suspended
  const awaitingUnlock = enabled && !playing && !suspended
  const muted = !enabled || suspended
  const label = suspended
    ? m.ambientPaused
    : awaitingUnlock
      ? m.ambientOn
      : enabled
        ? m.ambientOff
        : m.ambientOn

  const playingRef = useRef(isPlaying)
  const visibleRef = useRef(false)
  const animRef = useRef<{ play: (from?: number) => unknown; pause: () => unknown } | null>(null)
  const barsRef = useRef<Element[]>([])

  useGsapScope(btnRef, ({ gsap, qa, scope }) => {
    const bars = qa('[data-eq-bar]')
    if (!bars.length) return undefined

    barsRef.current = bars
    gsap.set(bars, { transformOrigin: '50% 100%', scaleY: playingRef.current ? 1 : 0.85 })

    const anim = gsap.fromTo(
      bars,
      { scaleY: 1 },
      {
        scaleY: 0.3,
        duration: 0.58,
        ease: 'sine.inOut',
        stagger: { each: 0.16, repeat: -1, yoyo: true },
        paused: true,
      },
    )
    animRef.current = anim

    const unobserve = observeMotion(scope, [
      {
        resume: () => {
          visibleRef.current = true
          if (playingRef.current) anim.play()
        },
        pause: () => {
          visibleRef.current = false
          anim.pause()
        },
      },
    ])

    return () => {
      unobserve()
      animRef.current = null
      barsRef.current = []
    }
  })

  useEffect(() => {
    playingRef.current = isPlaying
    if (isPlaying) {
      if (visibleRef.current) animRef.current?.play(0)
      return
    }
    animRef.current?.pause()
    for (const bar of barsRef.current) {
      tweenTo(bar, { scaleY: 0.85, duration: 0.2, ease: 'power2.out', overwrite: false })
    }
  }, [isPlaying])

  const handleClick = () => {
    if (svgRef.current) {
      tweenTo(svgRef.current, {
        scale: 0.82,
        duration: 0.08,
        ease: 'power2.in',
        onComplete: () => {
          if (svgRef.current) {
            tweenTo(svgRef.current, { scale: 1, duration: 0.28, ease: 'back.out(2.4)' })
          }
        },
      })
    }
    onPress()
  }

  const slashStyle = {
    strokeDasharray: 1,
    strokeDashoffset: muted ? 0 : 1,
    opacity: muted ? 1 : 0,
    transition: 'stroke-dashoffset 200ms ease, opacity 160ms ease',
  } as const

  return (
    <button
      ref={btnRef}
      type="button"
      data-ambient-toggle=""
      aria-label={label}
      aria-pressed={playing}
      onClick={handleClick}
      className={`relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-badge transition-[background-color,color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        isPlaying
          ? 'bg-primary/14 text-primary hover:bg-primary/20'
          : enabled && !suspended
            ? 'text-primary/85 hover:bg-card hover:text-primary'
            : 'text-muted-foreground hover:bg-card hover:text-foreground'
      } ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 20 20"
        className={`size-4 shrink-0 overflow-visible ${loading ? 'animate-pulse motion-reduce:animate-none' : ''}`}
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect width="20" height="20" fill="white" />
            <line
              x1="3.2"
              y1="6.2"
              x2="16.8"
              y2="16.8"
              pathLength={1}
              stroke="black"
              strokeWidth="3.2"
              strokeLinecap="round"
              style={slashStyle}
            />
          </mask>
        </defs>
        <g mask={`url(#${maskId})`} fill="currentColor">
          {EQ_BARS.map((bar) => (
            <rect
              key={bar.id}
              data-eq-bar=""
              x={bar.x}
              y={bar.y}
              width="2.2"
              height={bar.height}
              rx="1.1"
            />
          ))}
        </g>
        <line
          x1="3.2"
          y1="6.2"
          x2="16.8"
          y2="16.8"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          style={slashStyle}
        />
      </svg>
    </button>
  )
}
