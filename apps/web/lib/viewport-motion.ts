'use client'

/**
 * Viewport and tab-visibility gate for looping GSAP animations. Pauses any
 * repeating timeline/tween when its element scrolls off-screen or the browser
 * tab is hidden, cutting idle CPU and GPU usage to near zero.
 */
type Pausable = { pause: () => unknown; resume: () => unknown }

export function observeMotion(element: Element, animations: readonly Pausable[]): () => void {
  if (animations.length === 0) return () => {}
  let inView = true

  const sync = () => {
    const active = inView && (typeof document === 'undefined' || !document.hidden)
    for (const anim of animations) {
      if (active) anim.resume()
      else anim.pause()
    }
  }

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            const latest = entries[entries.length - 1]
            inView = Boolean(latest?.isIntersecting)
            sync()
          },
          { rootMargin: '80px 0px' },
        )
      : null
  io?.observe(element)

  const onVisibility = () => sync()
  if (typeof document !== 'undefined') {
    if (document.hidden) sync()
    document.addEventListener('visibilitychange', onVisibility)
  }

  return () => {
    io?.disconnect()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }
}
