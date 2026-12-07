/** Four-act GSAP launch (~1.92s): 3D tile ripple + orbital blocks, 3D wordmark + violet wave, charge, SVG portal fly-through. */
import type { GsapScopeApi } from '../../../lib/gsap'

type Gsap = GsapScopeApi['gsap']
export type SplashTimeline = ReturnType<Gsap['timeline']>

export interface SplashParts {
  tiles: HTMLElement[]
  ring: SVGElement | null
  hole: SVGElement | null
  rim: SVGElement | null
  mark: HTMLElement | null
  blocks: HTMLElement[]
  sheens: HTMLElement[]
  letters: HTMLElement[]
  aura: HTMLElement | null
  capsule: HTMLElement | null
  dots: HTMLElement[]
  track: HTMLElement | null
  wordWrap: HTMLElement | null
}

const BLOCK_ENTRY = [
  { x: -42, y: 34, rotateY: -68, rotateX: 26, rotation: -22 },
  { x: 0, y: -44, rotateY: 58, rotateX: -32, rotation: 16 },
  { x: 42, y: -28, rotateY: 72, rotateX: 24, rotation: 24 },
] as const

const gridStagger = (amount: number) => ({
  amount,
  from: 'center' as const,
  grid: [5, 7] as [number, number],
})

const BLOCK_SETTLED = {
  x: 0,
  y: 0,
  rotateX: 0,
  rotateY: 0,
  rotation: 0,
  scale: 1,
  opacity: 1,
  duration: 0.44,
  ease: 'back.out(1.7)',
} as const

export function playSplash(gsap: Gsap, p: SplashParts, onComplete: () => void): SplashTimeline {
  const tl = gsap.timeline({ onComplete })

  if (p.hole) gsap.set(p.hole, { scale: 0, rotation: -45, svgOrigin: '0 0' })
  if (p.rim) gsap.set(p.rim, { scale: 0, rotation: -45, opacity: 0, svgOrigin: '0 0' })
  if (p.letters.length > 0) gsap.set(p.letters, { '--tint': '0%' })

  // Act 1: shockwave ring + 3D tile ripple + 3D orbital block lock-in + per-block glass sheen.
  if (p.ring) {
    tl.fromTo(
      p.ring,
      { scale: 0.45, rotation: 45, opacity: 0.85, svgOrigin: '0 0' },
      { scale: 4.8, rotation: 0, opacity: 0, duration: 0.72, ease: 'power3.out' },
      0.04,
    )
  }
  if (p.tiles.length > 0) {
    tl.fromTo(
      p.tiles,
      { scale: 0.84, rotateX: -26, rotateY: 16, opacity: 0 },
      {
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        opacity: 1,
        duration: 0.46,
        stagger: gridStagger(0.34),
        ease: 'power3.out',
      },
      0,
    )
  }
  p.blocks.forEach((block, index) => {
    const start = BLOCK_ENTRY[index] ?? BLOCK_ENTRY[1]
    tl.fromTo(block, { ...start, scale: 0.68, opacity: 0 }, BLOCK_SETTLED, 0.05 + index * 0.06)
  })
  if (p.aura) {
    tl.fromTo(p.aura, { scale: 0.68, opacity: 0 }, { scale: 1.12, opacity: 1, duration: 0.5 }, 0.1)
  }
  if (p.sheens.length > 0) {
    tl.fromTo(
      p.sheens,
      { xPercent: -40, opacity: 0 },
      {
        xPercent: 240,
        keyframes: [
          { opacity: 0.9, duration: 0.16 },
          { opacity: 0, duration: 0.24 },
        ],
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.inOut',
      },
      0.34,
    )
  }

  // Act 2: monumental 3D wordmark unfold + color-mix violet wave + glass capsule & center-out rail.
  if (p.letters.length > 0) {
    tl.fromTo(
      p.letters,
      { yPercent: 115, rotateX: -72, opacity: 0, transformOrigin: '50% 100%' },
      { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.42, stagger: 0.032, ease: 'power3.out' },
      0.28,
    )
      .to(
        p.letters,
        { y: -5, '--tint': '100%', duration: 0.14, stagger: 0.025, ease: 'sine.out' },
        0.64,
      )
      .to(
        p.letters,
        { y: 0, '--tint': '0%', duration: 0.22, stagger: 0.025, ease: 'sine.inOut' },
        0.78,
      )
  }
  if (p.capsule) {
    tl.fromTo(
      p.capsule,
      { y: 14, scale: 0.94, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out' },
      0.42,
    )
  }
  if (p.dots.length > 0) {
    tl.fromTo(
      p.dots,
      { scale: 0.5, opacity: 0.3 },
      { scale: 1, opacity: 1, duration: 0.22, stagger: 0.09, ease: 'back.out(2)' },
      0.56,
    )
  }
  if (p.track) {
    tl.fromTo(p.track, { scaleX: 0 }, { scaleX: 1, duration: 0.68, ease: 'power2.inOut' }, 0.36)
  }

  // Act 3: anticipation — wordmark & capsule lift/blur while the three blocks charge.
  const fadeOutTargets = [p.wordWrap, p.capsule, p.aura].filter(Boolean)
  if (fadeOutTargets.length > 0) {
    tl.to(
      fadeOutTargets,
      { y: -14, scale: 0.95, opacity: 0, filter: 'blur(6px)', duration: 0.26, ease: 'power2.in' },
      1.14,
    )
  }
  if (p.mark) {
    tl.to(p.mark, { scale: 1.18, duration: 0.22, ease: 'power2.inOut' }, 1.16).to(
      p.mark,
      { scale: 2.4, opacity: 0, filter: 'blur(4px)', duration: 0.28, ease: 'expo.in' },
      1.36,
    )
  }

  // Act 4: portal fly-through — rotating rounded-square cutout + luminous rim + 3D tile scatter.
  if (p.hole) tl.to(p.hole, { scale: 17, rotation: 0, duration: 0.56, ease: 'expo.inOut' }, 1.36)
  if (p.rim) {
    tl.to(p.rim, { opacity: 0.95, duration: 0.08, ease: 'power1.out' }, 1.36)
      .to(p.rim, { scale: 17, rotation: 0, duration: 0.56, ease: 'expo.inOut' }, 1.36)
      .to(p.rim, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 1.72)
  }
  if (p.tiles.length > 0) {
    tl.to(
      p.tiles,
      {
        scale: 0.72,
        rotateX: 46,
        rotateY: -32,
        opacity: 0,
        duration: 0.42,
        stagger: gridStagger(0.2),
        ease: 'power3.in',
      },
      1.32,
    )
  }
  return tl
}
