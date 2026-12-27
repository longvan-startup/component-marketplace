/**
 * Blueprint Diagonal GSAP launch (~2.15s, ultra-lean 4 GPU layers):
 * - Starts after a brief 0.1s hydration settle so frame 1 never drops.
 * - Single-layer 128px square blueprint grid sweeps outward from center via
 *   GPU `clip-path: inset(...)` — every line draws evenly with 1 DOM node.
 * - 3-block Luva wireframe traces (`strokeDashoffset`) then fills with violet.
 * - `LUVA UI` decodes mechanically left-to-right, pauses cleanly, then two
 *   45-degree diagonal halves split apart along Luva's stepped angle.
 */
import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'

type Gsap = GsapScopeApi['gsap']
export type SplashTimeline = ReturnType<Gsap['timeline']>

export interface SplashParts {
  halfA: HTMLElement | null
  halfB: HTMLElement | null
  grid: HTMLElement | null
  center: HTMLElement | null
  strokes: SVGElement[]
  fills: SVGElement[]
  word: HTMLElement | null
  status: HTMLElement | null
  targetWord: string
}

const CIPHER_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function cipherFrame(target: string, progress: number): string {
  const locked = Math.floor(progress * target.length)
  const step = Math.floor(progress * 24)
  let out = ''
  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i] ?? ''
    if (ch === ' ') out += ' '
    else if (i < locked || progress >= 0.99) out += ch
    else out += CIPHER_GLYPHS[(step * 7 + i * 11) % CIPHER_GLYPHS.length] ?? ch
  }
  return out
}

export function playSplash(gsap: Gsap, p: SplashParts, onComplete: () => void): SplashTimeline {
  // Brief 100ms delay lets React finish initial hydration commit before frame 1 ticks.
  const tl = gsap.timeline({ delay: 0.1, onComplete })
  const upperTarget = p.targetWord.toUpperCase()

  // Act 1: Single-layer 128px square grid sweeps cleanly outward from center (zero multi-layer overhead).
  if (p.grid) {
    tl.fromTo(
      p.grid,
      { clipPath: 'inset(50% 50% 50% 50%)', opacity: 0.4 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.68,
        ease: 'power3.out',
      },
      0,
    )
  }

  // Act 2: Wireframe trace of the 3 stepped Luva blocks, followed by stepped violet fill.
  if (p.strokes.length > 0) {
    tl.fromTo(
      p.strokes,
      { strokeDashoffset: 92 },
      {
        strokeDashoffset: 0,
        duration: 0.52,
        stagger: 0.1,
        ease: 'power2.inOut',
      },
      0.18,
    )
  }
  if (p.fills.length > 0) {
    tl.fromTo(
      p.fills,
      { opacity: 0, scale: 0.84, transformOrigin: '50% 50%' },
      {
        opacity: 1,
        scale: 1,
        duration: 0.34,
        stagger: 0.085,
        ease: 'back.out(1.6)',
      },
      0.66,
    )
  }

  // Mechanical cipher decode for the brand wordmark (concept 2 typography motion).
  if (p.word) {
    const wordEl = p.word
    const state = { progress: 0 }
    wordEl.textContent = cipherFrame(upperTarget, 0)
    tl.fromTo(wordEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.24 }, 0.2)
    tl.to(
      state,
      {
        progress: 1,
        duration: 0.78,
        ease: 'none',
        onUpdate: () => {
          wordEl.textContent = cipherFrame(upperTarget, state.progress)
        },
        onComplete: () => {
          wordEl.textContent = upperTarget
        },
      },
      0.24,
    )
  }

  if (p.status) {
    tl.fromTo(
      p.status,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
      0.7,
    )
  }

  // Brief confident hold before splitting along the 45-degree diagonal.
  const fadeLayer = [p.center, p.grid].filter(Boolean)
  if (fadeLayer.length > 0) {
    tl.to(fadeLayer, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 1.44)
  }
  if (p.center) {
    tl.to(p.center, { scale: 0.94, duration: 0.24, ease: 'power2.in' }, 1.44)
  }

  // Act 3: 45-degree diagonal split matching Luva's stepped angle.
  if (p.halfA) {
    tl.to(p.halfA, { xPercent: -102, yPercent: -102, duration: 0.54, ease: 'power4.inOut' }, 1.54)
  }
  if (p.halfB) {
    tl.to(p.halfB, { xPercent: 102, yPercent: 102, duration: 0.54, ease: 'power4.inOut' }, 1.54)
  }

  return tl
}
