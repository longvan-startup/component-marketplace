/**
 * Choreography of the first-visit launch splash.
 *
 * Three beats inside ~1.12s (pure GPU transform, opacity, clip/blur):
 * 1. The three Luva brand blocks converge from diagonal offsets and lock into
 *    the staircase mark with a single subtle violet aura pulse.
 * 2. The wordmark rises out of its baseline mask while a brand-colour wave
 *    ripples across the letters and the hairline track completes.
 * 3. The lockup lifts with a short blur mask as five vertical shutter panels
 *    part from the centre upward to unveil the live page underneath.
 */
import type { GsapScopeApi } from '../../../lib/gsap'

type Gsap = GsapScopeApi['gsap']
export type SplashTimeline = ReturnType<Gsap['timeline']>

export interface SplashParts {
  blocks: HTMLElement[]
  letters: HTMLElement[]
  aura: HTMLElement | null
  track: HTMLElement | null
  status: HTMLElement | null
  stage: HTMLElement | null
  shutters: HTMLElement[]
}

/** Starting diagonal offsets for the three staircase blocks (bottom-left to top-right). */
const BLOCK_OFFSETS = [
  { x: -26, y: 22, rotation: -18 },
  { x: 0, y: -26, rotation: 14 },
  { x: 26, y: -18, rotation: 20 },
] as const

export function playSplash(
  gsap: Gsap,
  { blocks, letters, aura, track, status, stage, shutters }: SplashParts,
  onComplete: () => void,
): SplashTimeline {
  const tl = gsap.timeline({ onComplete })

  // Beat 1: three blocks converge from scale(0.76) — never scale(0) — into the staircase.
  blocks.forEach((block, index) => {
    const start = BLOCK_OFFSETS[index] ?? BLOCK_OFFSETS[1]
    tl.fromTo(
      block,
      {
        x: start.x,
        y: start.y,
        rotation: start.rotation,
        scale: 0.76,
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: 0.36,
        ease: 'back.out(1.65)',
      },
      index * 0.055,
    )
  })

  // Single restrained brand halo behind the mark as the three blocks lock in.
  if (aura) {
    tl.fromTo(
      aura,
      { scale: 0.72, opacity: 0 },
      { scale: 1.08, opacity: 1, duration: 0.42, ease: 'power2.out' },
      0.08,
    )
  }

  // Beat 2: wordmark letters lift cleanly from their masked baseline.
  if (letters.length > 0) {
    tl.fromTo(
      letters,
      { yPercent: 108, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.028,
        ease: 'power3.out',
      },
      0.18,
    )

    // Brief brand-violet ripple across the letters, echoing logo-motion.ts.
    tl.to(
      letters,
      {
        y: -4,
        color: 'var(--color-primary)',
        duration: 0.14,
        stagger: 0.024,
        ease: 'sine.out',
      },
      0.42,
    ).to(
      letters,
      {
        y: 0,
        color: 'var(--color-foreground)',
        duration: 0.22,
        stagger: 0.024,
        ease: 'sine.inOut',
      },
      0.54,
    )
  }

  // Precision hairline progress track + bilingual status cue.
  if (track) {
    tl.fromTo(track, { scaleX: 0 }, { scaleX: 1, duration: 0.52, ease: 'power2.inOut' }, 0.16)
  }
  if (status) {
    tl.fromTo(
      status,
      { y: 6, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.26, ease: 'power2.out' },
      0.24,
    )
  }

  // Beat 3: lockup lifts and blurs out while 5 vertical shutter columns sweep up from centre.
  if (stage) {
    tl.to(
      stage,
      {
        y: -14,
        scale: 0.96,
        opacity: 0,
        filter: 'blur(4px)',
        duration: 0.24,
        ease: 'power2.in',
      },
      0.7,
    )
  }

  if (shutters.length > 0) {
    tl.to(
      shutters,
      {
        yPercent: -102,
        duration: 0.4,
        stagger: { amount: 0.15, from: 'center' },
        ease: 'expo.inOut',
      },
      0.74,
    )
  }

  return tl
}
