/** Standalone reduced-motion helper, rAF loop, and lightweight style tween. */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function createFrameLoop(onTick: (dtSeconds: number) => void) {
  let rafId = 0
  let last = 0
  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
    last = now
    onTick(dt)
    if (rafId) rafId = window.requestAnimationFrame(frame)
  }
  return {
    wake() {
      if (rafId || typeof window === 'undefined') return
      last = 0
      rafId = window.requestAnimationFrame(frame)
    },
    sleep() {
      if (!rafId || typeof window === 'undefined') return
      window.cancelAnimationFrame(rafId)
      rafId = 0
    },
  }
}

export function tweenTo(
  el: HTMLElement,
  vars: {
    x?: number
    width?: number
    xPercent?: number
    scaleX?: number
    duration?: number
    ease?: string
  },
): void {
  const dur = prefersReducedMotion() ? 0 : Math.round((vars.duration ?? 0.25) * 1000)
  el.style.transition = `transform ${dur}ms cubic-bezier(0.22,1,0.36,1), width ${dur}ms cubic-bezier(0.22,1,0.36,1)`
  if (typeof vars.width === 'number') el.style.width = `${vars.width}px`
  if (typeof vars.x === 'number') el.style.transform = `translateX(${vars.x}px)`
  else if (typeof vars.xPercent === 'number') el.style.transform = `translateX(${vars.xPercent}%)`
  else if (typeof vars.scaleX === 'number') el.style.transform = `scaleX(${vars.scaleX})`
}
