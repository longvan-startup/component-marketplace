'use client'

/**
 * Viewport and tab-visibility gate for looping GSAP animations. Keeps looping
 * timelines/tweens paused until their element actually scrolls into the
 * viewport, and pauses them again when scrolled off-screen or the tab hides.
 */
type Pausable = { pause: () => unknown; resume: () => unknown }

export function observeMotion(element: Element, animations: readonly Pausable[]): () => void {
  if (animations.length === 0) return () => {}
  const hasIO = typeof IntersectionObserver !== 'undefined'
  let inView = !hasIO

  const sync = () => {
    const active = inView && (typeof document === 'undefined' || !document.hidden)
    for (const anim of animations) {
      if (active) anim.resume()
      else anim.pause()
    }
  }

  // Pause immediately on mount until IntersectionObserver confirms visibility.
  sync()

  const io = hasIO
    ? new IntersectionObserver(
        (entries) => {
          const latest = entries[entries.length - 1]
          inView = Boolean(latest?.isIntersecting)
          sync()
        },
        { rootMargin: '40px 0px' },
      )
    : null
  io?.observe(element)

  const onVisibility = () => sync()
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility)
  }

  return () => {
    io?.disconnect()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }
}
