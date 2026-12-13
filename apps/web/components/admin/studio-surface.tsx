'use client'

import { type HTMLAttributes, type PointerEvent, useEffect, useRef } from 'react'
import { tweenTo } from '../../lib/gsap'

/* Machined studio chassis with top-lit bevel depth and a razor-thin 1px
   pointer-tracking edge specular highlight (no foggy radial orbs). */
export function StudioSurface({
  className = '',
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & { className?: string }) {
  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--sx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--sy', `${event.clientY - rect.top}px`)
  }

  return (
    <section
      data-reveal
      onPointerMove={onMove}
      {...rest}
      className={`group/surface relative overflow-hidden rounded-xl border border-border bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_3px_rgba(24,24,27,0.06)] [--sx:50%] [--sy:0px] [[data-theme=dark]_&]:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_32px_-20px_rgba(0,0,0,0.9)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover/surface:opacity-100"
        style={{
          padding: '1px',
          background:
            'radial-gradient(240px circle at var(--sx) var(--sy), color-mix(in oklab, var(--color-primary) 55%, var(--color-foreground) 20%), transparent 70%)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {children}
    </section>
  )
}

/* Solari-style mechanical split-flap digit readout inspired by Luva UI's
   Split-Flap component. Individual digit tiles flip crisply when changed. */
export function SplitFlapCounter({
  value,
  minDigits = 2,
  suffix,
  size = 'md',
}: {
  value: number
  minDigits?: number
  suffix?: string
  size?: 'md' | 'lg'
}) {
  const raw = String(Math.max(0, Math.round(value))).padStart(minDigits, '0')
  const slots = Array.from(raw, (char, offset) => ({
    place: `p${raw.length - offset}`,
    char,
  }))
  const dims =
    size === 'lg'
      ? 'h-12 w-9 text-3xl sm:h-13 sm:w-10 sm:text-[34px]'
      : 'h-10 w-7.5 text-2xl sm:h-11 sm:w-8 sm:text-[26px]'

  return (
    <span className="inline-flex items-baseline gap-1 [perspective:320px]">
      <span className="sr-only">
        {value}
        {suffix ?? ''}
      </span>
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        {slots.map(({ place, char }) => (
          <FlapTile key={place} char={char} dims={dims} />
        ))}
      </span>
      {suffix ? (
        <span aria-hidden="true" className="font-mono text-base font-medium text-muted-foreground">
          {suffix}
        </span>
      ) : null}
    </span>
  )
}

function FlapTile({ char, dims }: { char: string; dims: string }) {
  const tileRef = useRef<HTMLSpanElement>(null)
  const prev = useRef(char)

  useEffect(() => {
    if (prev.current === char) return
    prev.current = char
    const tile = tileRef.current
    if (!tile) return
    tweenTo(tile, {
      rotateX: -65,
      duration: 0.08,
      ease: 'power2.in',
      onComplete: () => {
        tweenTo(tile, { rotateX: 0, duration: 0.24, ease: 'power3.out' })
      },
    })
  }, [char])

  return (
    <span
      ref={tileRef}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[5px] border border-border bg-muted/85 font-mono font-semibold tracking-tight text-foreground tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_2px_rgba(0,0,0,0.08)] [[data-theme=dark]_&]:bg-[#17171c] [[data-theme=dark]_&]:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_6px_rgba(0,0,0,0.45)] ${dims}`}
    >
      <span className="relative z-10 leading-none">{char}</span>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px bg-border/90 [[data-theme=dark]_&]:bg-black/75" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent [[data-theme=dark]_&]:from-white/[0.04]" />
    </span>
  )
}
