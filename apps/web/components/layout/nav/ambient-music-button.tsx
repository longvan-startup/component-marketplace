'use client'

/**
 * Discreet floating frosted-glass sound orb at the bottom-right corner so the
 * Navbar stays uncluttered while ambient lounge music remains one tap away even
 * when scrolling. Automatically stays beneath native <dialog> top-layer popups.
 */
import { useEffect, useRef } from 'react'
import { useAmbient } from '../../../features/audio/ambient-provider'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'

export function AmbientMusicButton() {
  const m = useMessages().layout
  const { enabled, playing, suspended, toggle } = useAmbient()
  const ref = useRef<HTMLButtonElement>(null)
  const animRef = useRef<{ play: () => void; pause: () => void } | null>(null)
  const playingRef = useRef(playing)
  playingRef.current = playing

  useGsapScope(ref, ({ gsap, qa, scope }) => {
    const bars = qa('[data-eq-bar]')
    if (!bars.length) return
    const anim = gsap.to(bars, {
      scaleY: 0.35,
      transformOrigin: '50% 100%',
      duration: 0.65,
      ease: 'sine.inOut',
      stagger: { each: 0.16, repeat: -1, yoyo: true },
      paused: !playingRef.current,
    })
    animRef.current = anim
    return observeMotion(scope, [
      {
        pause: () => anim.pause(),
        resume: () => {
          if (playingRef.current) anim.resume()
        },
      },
    ])
  })

  useEffect(() => {
    if (playing) animRef.current?.play()
    else animRef.current?.pause()
  }, [playing])

  const label = suspended ? m.ambientPaused : enabled ? m.ambientOff : m.ambientOn
  const activeVisual = enabled && !suspended

  return (
    <button
      ref={ref}
      type="button"
      data-ambient-toggle=""
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      onClick={toggle}
      className={`fixed bottom-4 right-4 z-40 grid size-10 cursor-pointer place-items-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:bottom-5 sm:right-5 ${
        activeVisual
          ? 'border-primary/40 bg-card/85 text-primary shadow-[0_8px_24px_-6px_color-mix(in_srgb,var(--color-primary)_35%,transparent)] hover:border-primary/60'
          : 'border-border/80 bg-card/75 text-muted-foreground shadow-md hover:border-border hover:text-foreground'
      }`}
    >
      <span aria-hidden="true" className="flex h-3.5 items-end gap-[2.5px]">
        {[12, 16, 10].map((h, i) => (
          <span
            key={h}
            data-eq-bar=""
            style={{ height: activeVisual ? `${h}px` : '5px' }}
            className={`w-[2.5px] rounded-full bg-current transition-[height,opacity] duration-200 ${
              activeVisual ? 'opacity-100' : 'opacity-45'
            } ${i === 1 && !playing && activeVisual ? 'opacity-80' : ''}`}
          />
        ))}
      </span>
      {!enabled ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[1.5px] w-4 -rotate-45 rounded-full bg-current opacity-70"
        />
      ) : null}
    </button>
  )
}
