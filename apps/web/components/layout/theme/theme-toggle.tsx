'use client'

/**
 * Light / dark switch. The icon is a sun that turns into a moon: the rays spin
 * away while the disc grows and a second circle slides in to carve the crescent.
 * The click point is where the block cascade starts.
 */
import {
  type MouseEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react'
import { useMessages } from '../../../i18n/client'
import { tweenTo } from '../../../lib/gsap'
import { currentTheme, restoreTheme, subscribeTheme, type Theme } from '../../../lib/theme'
import { IconButton } from '../../ui/icon-button'
import { switchTheme } from './theme-transition'

const MORPH_S = 0.6
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315]
const serverTheme = (): Theme => 'light'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme)
  const m = useMessages().layout
  const iconRef = useRef<SVGSVGElement>(null)
  const settled = useRef(false)
  const maskId = `theme-moon-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  useLayoutEffect(() => {
    restoreTheme()
  }, [])

  useEffect(() => {
    const icon = iconRef.current
    if (!icon) return
    const dark = theme === 'dark'
    // The first dark paint jumps to the moon; only later changes animate.
    const duration = settled.current ? MORPH_S : 0
    settled.current = settled.current || document.documentElement.dataset.theme === theme
    const part = (name: string) => icon.querySelector(`[data-part="${name}"]`) as Element
    tweenTo(part('disc'), { attr: { r: dark ? 9 : 5 }, duration, ease: 'back.out(1.6)' })
    tweenTo(part('bite'), { attr: { cx: dark ? 17 : 30, cy: dark ? 7 : -4 }, duration })
    tweenTo(part('rays'), {
      rotation: dark ? 135 : 0,
      scale: dark ? 0.3 : 1,
      opacity: dark ? 0 : 1,
      svgOrigin: '12 12',
      duration,
      ease: 'back.out(1.4)',
    })
  }, [theme])

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    void switchTheme(theme === 'dark' ? 'light' : 'dark', {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
    })
  }

  return (
    <IconButton
      label={theme === 'dark' ? m.toLight : m.toDark}
      onClick={toggle}
      className={className}
    >
      <svg ref={iconRef} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle data-part="bite" cx="30" cy="-4" r="8" fill="black" />
        </mask>
        <circle
          data-part="disc"
          cx="12"
          cy="12"
          r="5"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
        <g data-part="rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {RAYS.map((angle) => (
            <line
              key={angle}
              x1="12"
              y1="1.5"
              x2="12"
              y2="3.5"
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
        </g>
      </svg>
    </IconButton>
  )
}
