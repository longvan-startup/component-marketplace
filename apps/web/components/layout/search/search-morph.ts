/**
 * Three-beat GSAP morph choreography for the Search modal:
 * 1) compact glowing pill pops up from the trigger into the spotlight,
 * 2) left and right edges expand symmetrically outward (via mx-auto width),
 * 3) the full results box unfolds cleanly downward while content reveals.
 */
import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'

const PILL_WIDTH_PX = 136
const BAR_HEIGHT_PX = 64
const POP_LIFT_S = 0.28
const PILL_HOLD_S = 0.04
const EXPAND_X_S = 0.36
const UNFOLD_Y_S = 0.3
const CLOSE_UNFOLD_S = 0.18
const CLOSE_FOLD_X_S = 0.26
const CLOSE_DROP_S = 0.18

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function measureMorph(panel: HTMLElement, origin: HTMLElement | null) {
  const rect = panel.getBoundingClientRect()
  const fullW = Math.max(rect.width, 280)
  const fullH = Math.max(rect.height, BAR_HEIGHT_PX)

  let dx = 0
  let dy = -30
  if (origin) {
    const oRect = origin.getBoundingClientRect()
    if (oRect.width > 0 && oRect.height > 0) {
      dx = clamp(oRect.left + oRect.width / 2 - (rect.left + fullW / 2), -240, 240)
      dy = clamp(oRect.top + oRect.height / 2 - (rect.top + BAR_HEIGHT_PX / 2), -110, 110)
    }
  }

  return { fullW, fullH, dx, dy }
}

export function playSearchOpen(
  gsap: GsapScopeApi['gsap'],
  panel: HTMLElement,
  origin: HTMLElement | null,
  fromPointer: boolean,
) {
  const { fullW, fullH, dx, dy } = measureMorph(panel, fromPointer ? origin : null)
  const pillIcon = panel.querySelector<HTMLElement>('[data-search-pill-icon]')
  const headerRow = panel.querySelector<HTMLElement>('[data-search-header]')
  const body = panel.querySelector<HTMLElement>('[data-search-body]')
  const speed = fromPointer ? 1 : 0.78

  gsap.set(panel, {
    width: PILL_WIDTH_PX,
    height: BAR_HEIGHT_PX,
    borderRadius: 9999,
    x: fromPointer ? dx : 0,
    y: fromPointer ? dy : -22,
    scale: 0.76,
    opacity: 0,
    transformOrigin: '50% 32px',
  })
  if (pillIcon) gsap.set(pillIcon, { opacity: 1, scale: 1 })
  if (headerRow) gsap.set(headerRow, { opacity: 0 })
  if (body) gsap.set(body, { opacity: 0, y: 10 })

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(panel, { clearProps: 'width,height,borderRadius,transform,transformOrigin' })
      if (pillIcon) gsap.set(pillIcon, { opacity: 0 })
      if (headerRow) gsap.set(headerRow, { clearProps: 'opacity' })
      if (body) gsap.set(body, { clearProps: 'opacity,transform' })
    },
  })

  const expandStart = (POP_LIFT_S + PILL_HOLD_S) * speed
  const unfoldStart = expandStart + (EXPAND_X_S - 0.04) * speed

  // 1. Pop up into the spotlight as a compact lifted pill
  tl.to(panel, {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
    duration: POP_LIFT_S * speed,
    ease: 'back.out(1.65)',
  })
    // 2. Expand symmetrically outward to both left and right sides
    .to(
      panel,
      { width: fullW, borderRadius: 24, duration: EXPAND_X_S * speed, ease: 'power3.inOut' },
      expandStart,
    )
    // 3. Unfold results panel smoothly downward
    .to(panel, { height: fullH, duration: UNFOLD_Y_S * speed, ease: 'power3.out' }, unfoldStart)

  if (pillIcon) {
    tl.to(
      pillIcon,
      { opacity: 0, scale: 0.72, duration: 0.14 * speed, ease: 'power2.in' },
      expandStart,
    )
  }
  if (headerRow) {
    tl.to(
      headerRow,
      { opacity: 1, duration: 0.22 * speed, ease: 'power2.out' },
      expandStart + 0.1 * speed,
    )
  }
  if (body) {
    tl.to(
      body,
      { opacity: 1, y: 0, duration: 0.24 * speed, ease: 'power2.out' },
      unfoldStart + 0.05 * speed,
    )
  }
}

export function playSearchClose(
  gsap: GsapScopeApi['gsap'],
  panel: HTMLElement,
  origin: HTMLElement | null,
  onComplete: () => void,
) {
  gsap.killTweensOf(panel)
  const { fullW, fullH, dx, dy } = measureMorph(panel, origin)
  const pillIcon = panel.querySelector<HTMLElement>('[data-search-pill-icon]')
  const headerRow = panel.querySelector<HTMLElement>('[data-search-header]')
  const body = panel.querySelector<HTMLElement>('[data-search-body]')
  gsap.set(panel, { width: fullW, height: fullH, borderRadius: 24, transformOrigin: '50% 32px' })

  const tl = gsap.timeline({ onComplete })
  if (body) tl.to(body, { opacity: 0, duration: 0.12, ease: 'power2.in' }, 0)
  // 1. Fold results panel cleanly up into the search bar
  tl.to(panel, { height: BAR_HEIGHT_PX, duration: CLOSE_UNFOLD_S, ease: 'power2.inOut' }, 0)
    // 2. Pull both left and right edges symmetrically back into the compact pill
    .to(
      panel,
      { width: PILL_WIDTH_PX, borderRadius: 9999, duration: CLOSE_FOLD_X_S, ease: 'power3.inOut' },
      CLOSE_UNFOLD_S - 0.04,
    )
    // 3. Drop and fade smoothly back toward the header trigger
    .to(
      panel,
      {
        x: dx * 0.45,
        y: dy * 0.45,
        scale: 0.8,
        opacity: 0,
        duration: CLOSE_DROP_S,
        ease: 'power2.in',
      },
      `-=0.03`,
    )

  if (headerRow) {
    tl.to(headerRow, { opacity: 0, duration: 0.14, ease: 'power2.in' }, CLOSE_UNFOLD_S - 0.02)
  }
  if (pillIcon) {
    tl.to(
      pillIcon,
      { opacity: 1, scale: 1, duration: 0.12, ease: 'power2.out' },
      CLOSE_UNFOLD_S + 0.08,
    )
  }
}
