'use client'

import { prefersReducedMotion, tweenTo, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/** Sculptural Pricing Hero: giant "Luva Pro" intersected by animated liquid-glass Luva blocks. */
import { type PointerEvent, useRef } from 'react'

const GLASS_BLOCKS = [
  {
    id: 'front',
    cls: 'left-[10%] bottom-[6%] size-[42%] z-30 backdrop-blur-[4px] bg-linear-to-br from-white/24 via-violet-300/14 to-sky-300/18 dark:from-white/18 dark:via-violet-400/14 dark:to-cyan-300/12 shadow-[inset_1.5px_1.5px_4px_rgba(255,255,255,0.75),inset_-2px_-2px_7px_rgba(167,139,250,0.45),inset_2px_-2px_6px_rgba(56,189,248,0.28),0_14px_32px_rgba(0,0,0,0.24)]',
    depth: 1.45,
    z: 34,
    floatY: -9,
    rotZ: -7,
    rotY: 14,
    dur: 3.4,
  },
  {
    id: 'core',
    cls: 'left-[30%] top-[24%] size-[46%] z-20 backdrop-blur-[3px] bg-linear-to-tr from-violet-400/18 via-white/12 to-emerald-300/16 dark:from-violet-500/20 dark:via-white/8 dark:to-emerald-300/14 shadow-[inset_2px_1.5px_5px_rgba(255,255,255,0.82),inset_-2px_-2.5px_8px_rgba(139,92,246,0.55),inset_-1px_2px_6px_rgba(52,211,153,0.32),0_18px_40px_rgba(0,0,0,0.28)]',
    depth: 1.0,
    z: 0,
    floatY: 10,
    rotZ: 6,
    rotY: -12,
    dur: 4.1,
  },
  {
    id: 'crest',
    cls: 'right-[8%] top-[4%] size-[40%] z-10 backdrop-blur-[5px] bg-linear-to-bl from-indigo-400/24 via-white/14 to-fuchsia-400/16 dark:from-violet-600/26 dark:via-white/10 dark:to-cyan-400/14 shadow-[inset_1.5px_1.5px_4px_rgba(255,255,255,0.7),inset_-2px_-2px_8px_rgba(109,40,217,0.55),inset_2px_2px_6px_rgba(232,121,249,0.25),0_12px_28px_rgba(0,0,0,0.22)]',
    depth: 0.72,
    z: -34,
    floatY: -7,
    rotZ: 9,
    rotY: 11,
    dur: 3.8,
  },
] as const

export function PricingHero({ subtitle }: { subtitle: string }) {
  const headerRef = useRef<HTMLElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const blockRefs = useRef<(HTMLDivElement | null)[]>([])

  useGsapScope(headerRef, ({ gsap, qa, scope }) => {
    const anims: gsap.core.Animation[] = []
    GLASS_BLOCKS.forEach((cfg, idx) => {
      const node = blockRefs.current[idx]
      if (!node) return
      anims.push(
        gsap.fromTo(
          node,
          {
            z: cfg.z,
            y: -cfg.floatY * 0.5,
            rotationZ: -cfg.rotZ * 0.45,
            rotationY: -cfg.rotY * 0.45,
          },
          {
            z: cfg.z,
            y: cfg.floatY,
            rotationZ: cfg.rotZ,
            rotationY: cfg.rotY,
            duration: cfg.dur,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            delay: idx * 0.35,
          },
        ),
      )
    })

    const glints = qa('[data-glass-glint]')
    if (glints.length) {
      anims.push(
        gsap.fromTo(
          glints,
          { xPercent: -140, skewX: -24 },
          {
            xPercent: 260,
            duration: 2.6,
            ease: 'power1.inOut',
            stagger: 0.55,
            repeat: -1,
            repeatDelay: 1.8,
          },
        ),
      )
    }
    return observeMotion(scope, anims)
  })

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    if (rigRef.current) {
      tweenTo(rigRef.current, {
        rotateY: nx * 16,
        rotateX: -ny * 12,
        duration: 0.5,
        ease: 'power2.out',
      })
    }
    GLASS_BLOCKS.forEach((cfg, idx) => {
      const node = blockRefs.current[idx]
      if (node)
        tweenTo(node, {
          x: nx * 16 * cfg.depth,
          duration: 0.55,
          ease: 'power2.out',
          overwrite: 'auto',
        })
    })
  }

  const onLeave = () => {
    if (rigRef.current)
      tweenTo(rigRef.current, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out' })
    for (const node of blockRefs.current) {
      if (node) tweenTo(node, { x: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
    }
  }

  const onPulse = () => {
    const rig = rigRef.current
    if (prefersReducedMotion() || !rig) return
    tweenTo(rig, {
      scale: 1.1,
      duration: 0.16,
      ease: 'power2.out',
      onComplete: () => tweenTo(rig, { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.45)' }),
    })
  }

  return (
    <header
      ref={headerRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative isolate flex flex-col items-center px-4 pb-6 pt-10 text-center sm:pb-10 sm:pt-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-6 -z-10 h-[300px] bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-foreground)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-foreground)_6%,transparent)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_62%_60%_at_50%_46%,black,transparent_74%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 -z-10 h-32 w-72 rounded-full bg-primary/14 blur-3xl dark:bg-primary/22"
      />

      {/* Giant wordmark intersected by floating translucent liquid-glass Luva sculpture */}
      <div
        onPointerDown={onPulse}
        className="relative inline-flex cursor-pointer select-none items-center justify-center py-4 [perspective:950px]"
      >
        <h1 className="inline-flex items-baseline gap-[0.18em] text-[clamp(3.1rem,11.5vw,6.25rem)] font-bold leading-none tracking-[-0.045em] text-foreground">
          <span>Luva</span>
          <span className="text-foreground/92">Pro</span>
        </h1>

        <div
          ref={rigRef}
          aria-hidden="true"
          data-glass-sculpture=""
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 size-[clamp(7.2rem,24vw,12.5rem)] -translate-x-1/2 -translate-y-1/2 will-change-transform [transform-style:preserve-3d]"
        >
          {GLASS_BLOCKS.map((cfg, idx) => (
            <div
              key={cfg.id}
              ref={(el) => {
                blockRefs.current[idx] = el
              }}
              style={{ transform: `translateZ(${cfg.z}px)` }}
              className={`absolute overflow-hidden rounded-[26%] border border-white/55 will-change-transform dark:border-white/35 ${cfg.cls}`}
            >
              <span className="absolute inset-[1px] rounded-[24%] bg-linear-to-br from-white/30 via-transparent to-transparent" />
              <span
                data-glass-glint=""
                className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/45 to-transparent opacity-80"
              />
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 max-w-[34rem] text-balance text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
        {subtitle}
      </p>
    </header>
  )
}
