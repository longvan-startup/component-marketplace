'use client'

/**
 * GSAP integration for `apps/web` — the ONLY entry point for animation.
 *
 * Rules encoded here (see apps/web/README.md § Animation — GSAP):
 * - Animations live in **client islands only** — never import `gsap` directly
 *   from a Server Component; mount an island that uses this hook instead.
 * - Every mount is scoped: tweens registered inside `setup` are created
 *   through `gsap.context()` and reverted on unmount (no leaked global
 *   listeners, no double-mount flicker in strict mode).
 * - `prefers-reduced-motion: reduce` short-circuits before any tween is
 *   created — accessibility is the default, not an opt-in.
 * - Plugins are NOT registered globally here. When a plugin is needed
 *   (e.g. ScrollTrigger…), register it inside the island with the same
 *   context/revert lifecycle — keeps the RSC bundle clean.
 *
 * Full onboarding guide: `apps/web/README.md`.
 */

import { gsap } from 'gsap'
import { type RefObject, useEffect, useRef } from 'react'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * `true` when the user asked the OS to reduce motion. Server render → `true`
 * (SSR never runs tweens; the island takes over after hydration).
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** Tools handed to a `useGsapScope` setup callback. */
export interface GsapScopeApi {
  /** The full gsap core — entry, timeline, from/to, set… */
  gsap: typeof gsap
  /** Query ONE element strictly inside the island scope (or `null`). */
  q: <T extends Element = Element>(selector: string) => T | null
  /** Query ALL elements strictly inside the island scope. */
  qa: <T extends Element = Element>(selector: string) => T[]
  /** The scope root element the island is bound to. */
  scope: HTMLElement
}

/**
 * Bind a GSAP animation setup to a client island with automatic cleanup.
 *
 * `setup` runs ONCE after mount (client only). Anything created inside it —
 * tweens, timelines, event listeners added through `api.gsap` internals — is
 * reverted on unmount, so navigating away never leaves zombie tweens behind.
 * When the user prefers reduced motion, `setup` is never invoked at all.
 *
 * Usage (client island):
 *
 * ```tsx
 * 'use client'
 * import { useRef } from 'react'
 * import { useGsapScope } from '../../lib/gsap'
 *
 * export function HeroIsland() {
 *   const scopeRef = useRef<HTMLDivElement>(null)
 *   useGsapScope(scopeRef, ({ gsap, qa }) => {
 *     gsap.from(qa('.hero-line'), { y: 12, opacity: 0, stagger: 0.06 })
 *   })
 *   return <div ref={scopeRef}>…</div>
 * }
 * ```
 */
export function useGsapScope(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (api: GsapScopeApi) => (() => void) | undefined,
): void {
  // Latest-ref pattern: parents may pass an inline arrow (new identity every
  // render) WITHOUT restarting animations — the effect below runs once per
  // mount and always invokes the most recent setup at that moment.
  const setupRef = useRef(setup)
  useEffect(() => {
    setupRef.current = setup
  }, [setup])

  useEffect(() => {
    const node = scopeRef.current
    if (!node) return

    // Accessibility first: no tween is ever created for reduced-motion users.
    if (prefersReducedMotion()) return

    let cleanup: (() => void) | undefined
    const context = gsap.context(() => {
      const result = setupRef.current({
        gsap,
        q: <T extends Element = Element>(selector: string): T | null =>
          node.querySelector<T>(selector),
        qa: <T extends Element = Element>(selector: string): T[] =>
          Array.from(node.querySelectorAll<T>(selector)),
        scope: node,
      })
      if (typeof result === 'function') cleanup = result
    }, node)

    return () => {
      cleanup?.()
      context.revert()
    }
    // Runs once per island mount — a changed setupREF identity only updates
    // what a future mount would run; a changed scopeRef re-binds cleanly.
  }, [scopeRef])
}

/**
 * Runs `onFrame(seconds)` on every animation frame, driven by GSAP's ticker, and
 * only while awake. Canvas effects use it so that GSAP stays the one frame source.
 * `wake()` starts the loop, `sleep()` stops it. `prefers-reduced-motion` callers
 * should not wake it at all.
 */
export function createFrameLoop(onFrame: (dtSeconds: number) => void): {
  wake: () => void
  sleep: () => void
} {
  let awake = false
  let last = 0
  const tick = (time: number) => {
    const dt = last ? time - last : 0
    last = time
    onFrame(dt)
  }
  return {
    wake: () => {
      if (awake) return
      awake = true
      last = 0
      gsap.ticker.add(tick)
    },
    sleep: () => {
      if (!awake) return
      awake = false
      gsap.ticker.remove(tick)
    },
  }
}

/**
 * Fades an element to `opacity` with GSAP. Under prefers-reduced-motion the
 * change is applied at once, with no tween.
 */
export function tweenOpacity(element: Element, opacity: number, duration: number): void {
  if (prefersReducedMotion()) {
    ;(element as HTMLElement).style.opacity = String(opacity)
    return
  }
  gsap.to(element, { opacity, duration, ease: 'power2.inOut', overwrite: 'auto' })
}

/**
 * Slides an element vertically by `yPercent` of its own height (0 = in place,
 * -100 = just above the viewport). Under prefers-reduced-motion the move is
 * applied at once, with no tween.
 */
export function tweenSlide(element: Element, yPercent: number, duration: number): void {
  if (prefersReducedMotion()) {
    ;(element as HTMLElement).style.transform = yPercent === 0 ? '' : `translateY(${yPercent}%)`
    return
  }
  gsap.to(element, { yPercent, duration, ease: 'power2.out', overwrite: 'auto' })
}

/**
 * Tweens an element to `vars` in response to a state change. Under
 * prefers-reduced-motion the end state is applied at once.
 */
export function tweenTo(element: Element, vars: Parameters<typeof gsap.to>[1]): void {
  const duration = prefersReducedMotion() ? 0 : vars.duration
  gsap.to(element, { overwrite: 'auto', ...vars, duration })
}

/** Reports linear progress, 0 to 1, over `duration` seconds. Resolves when done. */
export function tweenProgress(
  duration: number,
  onUpdate: (progress: number) => void,
): Promise<void> {
  return new Promise((resolve) => {
    const state = { progress: 0 }
    gsap.to(state, {
      progress: 1,
      duration,
      ease: 'none',
      onUpdate: () => onUpdate(state.progress),
      onComplete: resolve,
    })
  })
}
