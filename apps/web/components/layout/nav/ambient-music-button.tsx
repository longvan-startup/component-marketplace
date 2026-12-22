'use client'

/**
 * Compact inline equalizer button living inside the Navbar utility pill so
 * ambient lounge music stays one click away without crowding the header or
 * floating over page content.
 */
import { useEffect, useRef } from 'react'
import { useAmbient } from '../../../features/audio/ambient-provider'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'

export function AmbientMusicButton({ className = '' }: { className?: string }) {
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

  const awaitingUnlock = enabled && !playing && !suspended
  const label = suspended
    ? m.ambientPaused
    : awaitingUnlock
      ? m.ambientOn
      : enabled
        ? m.ambientOff
        : m.ambientOn
  const activeVisual = enabled && !suspended

  return (
    <button
      ref={ref}
      type="button"
      data-ambient-toggle=""
      aria-label={label}
      aria-pressed={playing}
      title={label}
      onClick={toggle}
      className={`relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-badge transition-[background-color,color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        playing && !suspended
          ? 'bg-primary/14 text-primary hover:bg-primary/20'
          : activeVisual
            ? 'text-primary/80 hover:bg-card hover:text-primary'
            : 'text-muted-foreground hover:bg-card hover:text-foreground'
      } ${className}`}
    >
      <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
        {[10, 14, 8].map((h, i) => (
          <span
            key={h}
            data-eq-bar=""
            style={{ height: activeVisual ? `${h}px` : '4px' }}
            className={`w-[2px] rounded-full bg-current transition-[height,opacity] duration-200 ${
              playing && !suspended
                ? 'opacity-100'
                : activeVisual
                  ? i === 1
                    ? 'opacity-80'
                    : 'opacity-55'
                  : 'opacity-45'
            }`}
          />
        ))}
      </span>
      {!enabled ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[1.5px] w-3.5 -rotate-45 rounded-full bg-current opacity-70"
        />
      ) : null}
    </button>
  )
}
