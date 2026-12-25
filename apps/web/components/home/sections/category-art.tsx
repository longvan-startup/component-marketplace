'use client'

/**
 * Animated miniature drawings inside each Home category card. Plays tailored
 * GSAP motion per category and rests still under prefers-reduced-motion.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { useRef } from 'react'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'

const FRAMES = [
  { id: 'f1', place: 'translate-y-6 -rotate-24', fill: 'bg-primary/20' },
  { id: 'f2', place: '-translate-y-2 -rotate-12', fill: 'bg-primary/32' },
  { id: 'f3', place: '-translate-y-6 rotate-0', fill: 'bg-primary/50' },
  { id: 'f4', place: '-translate-y-2 rotate-12', fill: 'bg-primary/75' },
  { id: 'f5', place: 'translate-y-6 rotate-24', fill: 'bg-primary shadow-md' },
]

const SLIDERS = [
  { id: 's1', init: 0.34, stops: [0.78, 0.24, 0.34] },
  { id: 's2', init: 0.76, stops: [0.28, 0.86, 0.76] },
  { id: 's3', init: 0.5, stops: [0.84, 0.3, 0.5] },
] as const

function playCategoryArt(category: CatalogCategory, { gsap, q, qa, scope }: GsapScopeApi) {
  if (category === 'animation') {
    const blocks = qa('[data-cat-block]')
    if (!blocks.length) return
    /* without a start value the brightness grows from 0 and a block turns dark first */
    gsap.set(blocks, { filter: 'brightness(1)' })
    const tl = gsap
      .timeline({ repeat: -1, repeatDelay: 0.45 })
      .to(blocks, {
        y: -11,
        scale: 1.18,
        filter: 'brightness(1.25)',
        duration: 0.32,
        ease: 'power2.out',
        stagger: 0.11,
      })
      .to(
        blocks,
        {
          y: 0,
          scale: 1,
          filter: 'brightness(1)',
          duration: 0.42,
          ease: 'back.out(1.8)',
          stagger: 0.11,
        },
        0.24,
      )
    return observeMotion(scope, [tl])
  }

  if (category === 'react-component') {
    const [knob, track, btn, sheen, avatar] = ['knob', 'track', 'btn', 'sheen', 'avatar'].map((k) =>
      q(`[data-cat-${k}]`),
    )
    const lines = qa('[data-cat-line]')
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
    if (knob && track) {
      tl.to(knob, { x: -16, duration: 0.38, ease: 'back.out(1.7)' }, 0.35)
        .to(track, { opacity: 0.45, duration: 0.3 }, 0.35)
        .to(lines, { scaleX: 0.78, transformOrigin: '0% 50%', duration: 0.35, stagger: 0.06 }, 0.4)
        .to(knob, { x: 0, duration: 0.38, ease: 'back.out(1.8)' }, 1.45)
        .to(track, { opacity: 1, duration: 0.3 }, 1.45)
        .to(lines, { scaleX: 1, duration: 0.35, stagger: 0.06 }, 1.5)
    }
    if (avatar) tl.to(avatar, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1 }, 1.5)
    if (btn) {
      tl.to(btn, { scale: 0.93, duration: 0.14, ease: 'power2.in' }, 2.15).to(
        btn,
        { scale: 1, duration: 0.28, ease: 'back.out(2)' },
        2.29,
      )
    }
    if (sheen) {
      tl.fromTo(
        sheen,
        { xPercent: -140, skewX: -20 },
        { xPercent: 280, duration: 0.75, ease: 'power1.inOut' },
        2.22,
      )
    }
    return observeMotion(scope, [tl])
  }

  const anims: gsap.core.Animation[] = []
  qa<HTMLElement>('[data-cat-slider]').forEach((row, index) => {
    const spec = SLIDERS[index]
    const fill = row.querySelector<HTMLElement>('[data-cat-fill]')
    const handle = row.querySelector<HTMLElement>('[data-cat-handle]')
    if (!spec || !fill || !handle) return
    const state = { p: spec.init }
    const apply = () => {
      const width = row.offsetWidth || 136
      gsap.set(fill, { scaleX: state.p, transformOrigin: 'left center' })
      gsap.set(handle, { x: state.p * width })
    }
    apply()
    const tl = gsap.timeline({ repeat: -1, delay: index * 0.28 })
    for (const stop of spec.stops) {
      tl.to(state, { p: stop, duration: 1.05, ease: 'power2.inOut', onUpdate: apply }).to(
        handle,
        { scale: 1.22, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' },
        '-=0.14',
      )
    }
    anims.push(tl)
  })
  return observeMotion(scope, anims)
}

function MotionArt() {
  return (
    <div className="flex items-center gap-2">
      {FRAMES.map((frame) => (
        <span key={frame.id} className={`block ${frame.place}`}>
          <span
            data-cat-block=""
            className={`block size-9 rounded-xl ${frame.fill} shadow-[0_6px_18px_color-mix(in_srgb,var(--color-violet-500)_22%,transparent)]`}
          />
        </span>
      ))}
    </div>
  )
}

function ComponentArt() {
  return (
    <div className="flex w-44 flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-md">
      <div className="flex items-center gap-2">
        <span data-cat-avatar="" className="block size-8 rounded-badge bg-primary/30" />
        <span className="flex flex-1 flex-col gap-1.5">
          <span data-cat-line="" className="block h-2 w-3/4 rounded-badge bg-foreground/70" />
          <span data-cat-line="" className="block h-2 w-1/2 rounded-badge bg-muted-foreground/40" />
        </span>
        <span data-cat-track="" className="flex h-5 w-9 justify-end rounded-badge bg-primary p-0.5">
          <span data-cat-knob="" className="block size-4 rounded-badge bg-primary-foreground" />
        </span>
      </div>
      <div className="flex gap-2">
        <span
          data-cat-btn=""
          className="relative flex h-7 flex-1 items-center justify-center overflow-hidden rounded-badge bg-primary"
        >
          <span className="block h-1.5 w-8 rounded-badge bg-primary-foreground" />
          <span
            data-cat-sheen=""
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/60 to-transparent"
          />
        </span>
        <span className="block h-7 flex-1 rounded-badge border border-border bg-muted" />
      </div>
    </div>
  )
}

function ToolArt() {
  return (
    <div className="flex w-44 flex-col gap-5 rounded-2xl border border-border bg-card px-5 py-5 shadow-md">
      {SLIDERS.map((slider) => (
        <span
          key={slider.id}
          data-cat-slider=""
          className="relative block h-1.5 rounded-[3px] bg-muted-hover"
        >
          <span
            data-cat-fill=""
            style={{ transform: `scaleX(${slider.init})`, transformOrigin: 'left center' }}
            className="absolute inset-0 rounded-[3px] bg-linear-to-r from-violet-700 via-primary to-violet-300"
          />
          <span
            data-cat-handle=""
            style={{ left: 0, transform: `translateX(${Math.round(slider.init * 136)}px)` }}
            className="absolute top-1/2 -ml-2 -mt-2 block size-4 rounded-[4px] border border-white/45 bg-linear-to-br from-primary-light via-primary to-primary-dark shadow-sm"
          />
        </span>
      ))}
    </div>
  )
}

export function CategoryArt({ category, still }: { category: CatalogCategory; still?: boolean }) {
  const scopeRef = useRef<HTMLDivElement>(null)
  useGsapScope(scopeRef, (api) => (still ? undefined : playCategoryArt(category, api)))
  return (
    <div ref={scopeRef} className="flex items-center justify-center">
      {category === 'animation' ? (
        <MotionArt />
      ) : category === 'react-component' ? (
        <ComponentArt />
      ) : (
        <ToolArt />
      )}
    </div>
  )
}
