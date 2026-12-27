'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
import { Button } from '@marketplace/web-kit/ui/button'
import { type PointerEvent, useEffect, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconUpload } from './avatar-icons'

const DOTS = Array.from({ length: 14 }, (_, index) => (index * 360) / 14)

type Gsap = GsapScopeApi['gsap']
type Loops = { gsap: Gsap; spin: ReturnType<Gsap['to']>[]; dots: Element[]; core: Element | null }

/* The drop portal. A dashed ring and a halo of dots turn slowly around it, and
   a soft light follows the pointer. When a photo is dragged over the dialog
   the ring spins up, the dots pull in and brighten, and the core swells, as if
   it were about to swallow the file. */
export function AvatarDropzone({
  dragging,
  problem,
  onBrowse,
}: {
  dragging: boolean
  problem: string | null
  onBrowse: () => void
}) {
  const m = useMessages().account
  const rootRef = useRef<HTMLDivElement>(null)
  const loops = useRef<Loops | null>(null)

  useGsapScope(rootRef, ({ gsap, q, qa, scope }) => {
    const spin = [
      gsap.to(q('[data-portal-ring]'), { rotation: 360, duration: 26, ease: 'none', repeat: -1 }),
      gsap.to(q('[data-portal-orbit]'), { rotation: -360, duration: 34, ease: 'none', repeat: -1 }),
    ]
    const bob = gsap.to(q('[data-portal-icon]'), {
      y: -4,
      duration: 1.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })
    gsap.fromTo(
      qa('[data-portal-dot]'),
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, stagger: 0.03, ease: 'back.out(3)' },
    )
    gsap.from(qa('[data-portal-rise]'), {
      y: 12,
      opacity: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out',
      delay: 0.1,
    })
    loops.current = { gsap, spin, dots: qa('[data-portal-dot]'), core: q('[data-portal-core]') }
    // the loops rest while the tab is hidden
    const stopWatching = observeMotion(scope, [...spin, bob])
    return () => {
      stopWatching()
      loops.current = null
    }
  })

  // The drag state comes from the dialog, which takes drops anywhere on it.
  useEffect(() => {
    const live = loops.current
    if (!live) return
    const { gsap, spin, dots, core } = live
    for (const tween of spin)
      gsap.to(tween, { timeScale: dragging ? 7 : 1, duration: 0.6, ease: 'power2.out' })
    gsap.to(dots, {
      y: dragging ? 26 : 0,
      scale: dragging ? 1.7 : 1,
      duration: dragging ? 0.5 : 0.8,
      ease: dragging ? 'back.out(2)' : 'elastic.out(1, 0.5)',
      stagger: { each: 0.015, from: 'random' },
    })
    if (core)
      gsap.to(core, {
        scale: dragging ? 1.08 : 1,
        duration: 0.5,
        ease: dragging ? 'back.out(2.5)' : 'power3.out',
      })
  }, [dragging])

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--gx', `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty('--gy', `${event.clientY - box.top}px`)
  }

  return (
    <div
      ref={rootRef}
      data-dragging={dragging ? '' : undefined}
      className="group flex flex-col items-center gap-5 py-2"
    >
      <div onPointerMove={follow} className="relative size-60 [--gx:50%] [--gy:50%]">
        <span
          aria-hidden="true"
          className="absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_var(--gx)_var(--gy),color-mix(in_oklab,var(--color-primary)_28%,transparent),transparent_62%)] opacity-70 transition-opacity duration-500 group-data-dragging:opacity-100"
        />
        <svg
          data-portal-ring=""
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="absolute inset-0 size-full"
        >
          <circle
            cx="120"
            cy="120"
            r="116"
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="3 9"
            strokeLinecap="round"
            className="stroke-primary-light/70 transition-[stroke] duration-300 group-data-dragging:stroke-primary-light"
          />
        </svg>
        <span data-portal-orbit="" aria-hidden="true" className="absolute inset-0">
          {DOTS.map((angle) => (
            <span
              key={angle}
              className="absolute left-1/2 top-1/2 size-0"
              style={{ transform: `rotate(${angle}deg) translateY(-102px)` }}
            >
              <span
                data-portal-dot=""
                className="absolute -left-1 -top-1 block size-2 rounded-full bg-primary-light shadow-[0_0_10px_var(--color-primary)] group-data-dragging:bg-primary-foreground"
              />
            </span>
          ))}
        </span>
        <div
          data-portal-core=""
          className="absolute inset-[42px] flex flex-col items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-center shadow-[0_18px_50px_-20px_var(--color-primary)] transition-colors duration-300 group-data-dragging:border-primary"
        >
          <span
            data-portal-icon=""
            className="flex size-11 items-center justify-center rounded-full bg-primary/12 text-primary"
          >
            <IconUpload className="size-5" />
          </span>
          <span className="text-sm font-medium text-foreground">
            {dragging ? m.avatarDropActive : m.avatarDrop}
          </span>
        </div>
      </div>
      <span
        data-portal-rise=""
        className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
      >
        {m.avatarOr}
      </span>
      <Button data-portal-rise="" variant="secondary" onClick={onBrowse} className="min-h-11">
        {m.avatarBrowse}
      </Button>
      <p data-portal-rise="" className="text-xs text-muted-foreground">
        {m.avatarHint}
      </p>
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      ) : null}
    </div>
  )
}
