/** Finger press on the hero: dots and letters dent toward it and spring back. */
export const PRESS_RADIUS = 56
export const PRESS_SPRING = { stiffness: 320, damping: 15, mass: 1 } as const
/** Off-screen point meaning "no finger". */
export const NO_TOUCH = { x: -9999, y: -9999 } as const

const DOT_PULL = 2.5
const DOT_SINK = 3
const DOT_SCALE = 1.4
const FADE_IN = 3.5
const FADE_OUT = 1.2
/** x, y, r, press, show, ox, oy, vx, vy */
export const DOT_STRIDE = 9
const FRAME_W = 1440
const FRAME_H = 480

/** Cover-maps the 1440x480 artwork and keeps the dots that land in the hero. */
export function layoutDots(artwork: readonly number[], width: number, height: number): number[] {
  const base = Math.max(width / FRAME_W, height / FRAME_H)
  const offsetX = (width - FRAME_W * base) / 2
  const offsetY = (height - FRAME_H * base) / 2
  const out: number[] = []
  for (let i = 0; i + 2 < artwork.length; i += 3) {
    const x = (artwork[i] ?? 0) * base + offsetX
    const y = (artwork[i + 1] ?? 0) * base + offsetY
    if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue
    out.push(x, y, (artwork[i + 2] ?? 0) * base * DOT_SCALE, 0, 0, 0, 0, 0, 0)
  }
  return out
}

export interface DotGrid {
  spacing: number
  offset: number
  radius: number
}

/** An even grid of dots, the first one at `offset`. */
export function gridDots(grid: DotGrid, width: number, height: number): number[] {
  const out: number[] = []
  for (let y = grid.offset; y < height; y += grid.spacing) {
    for (let x = grid.offset; x < width; x += grid.spacing) {
      out.push(x, y, grid.radius, 0, 0, 0, 0, 0, 0)
    }
  }
  return out
}

/**
 * Advances every dot in place. Returns true while any dot still moves, so the
 * caller can stop its frame loop.
 */
export function stepDots(
  dots: number[],
  touchX: number,
  touchY: number,
  dt: number,
  draw: (x: number, y: number, radius: number, opacity: number) => void,
): boolean {
  'worklet'
  const radius2 = PRESS_RADIUS * PRESS_RADIUS
  let moving = false
  for (let i = 0; i < dots.length; i += DOT_STRIDE) {
    const x = dots[i] as number
    const y = dots[i + 1] as number
    const dx = touchX - x
    const dy = touchY - y
    const d2 = dx * dx + dy * dy
    let show = dots[i + 4] as number
    if (d2 >= radius2 && show === 0) continue

    let press = dots[i + 3] as number
    let ox = dots[i + 5] as number
    let oy = dots[i + 6] as number
    let vx = dots[i + 7] as number
    let vy = dots[i + 8] as number
    let target = 0
    let tx = 0
    let ty = 0
    if (d2 < radius2) {
      target = (1 - d2 / radius2) ** 2
      const dist = Math.sqrt(d2) || 1
      tx = (dx / dist) * DOT_PULL * target
      ty = (dy / dist) * DOT_PULL * target + DOT_SINK * target
    }
    press += (target - press) * Math.min(1, dt * 14)
    vx += (PRESS_SPRING.stiffness * (tx - ox) - PRESS_SPRING.damping * vx) * dt
    vy += (PRESS_SPRING.stiffness * (ty - oy) - PRESS_SPRING.damping * vy) * dt
    ox += vx * dt
    oy += vy * dt
    const visible = Math.max(press, Math.min(1, Math.abs(ox) + Math.abs(oy)))
    show += (visible - show) * Math.min(1, dt * (visible > show ? FADE_IN : FADE_OUT))

    if (show < 0.01 && press < 0.01 && Math.abs(vx) < 0.01 && Math.abs(vy) < 0.01) {
      press = 0
      show = 0
      ox = 0
      oy = 0
      vx = 0
      vy = 0
    } else {
      moving = true
      draw(x + ox, y + oy, (dots[i + 2] as number) * (1 + 0.25 * press), Math.min(1, show) * 0.9)
    }
    dots[i + 3] = press
    dots[i + 4] = show
    dots[i + 5] = ox
    dots[i + 6] = oy
    dots[i + 7] = vx
    dots[i + 8] = vy
  }
  return moving
}

const LETTER_PULL = 4
const LETTER_SINK = 5
const LETTER_REF_FONT = 64

/** How far a letter centred at cx, cy and half-sized hw x hh dents, per axis. */
export function letterDent(
  touchX: number,
  touchY: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  fontSize: number,
): { x: number; y: number } {
  'worklet'
  const gapX = Math.max(0, Math.abs(touchX - cx) - hw)
  const gapY = Math.max(0, Math.abs(touchY - cy) - hh)
  const d2 = gapX * gapX + gapY * gapY
  const radius2 = PRESS_RADIUS * PRESS_RADIUS
  if (d2 >= radius2) return { x: 0, y: 0 }
  const amp = Math.min(1, Math.max(0.4, fontSize / LETTER_REF_FONT))
  const press = (1 - d2 / radius2) ** 2
  const dx = touchX - cx
  const dy = touchY - cy
  const dist = Math.hypot(dx, dy) || 1
  return {
    x: (dx / dist) * LETTER_PULL * amp * press,
    y: (dy / dist) * LETTER_PULL * amp * press + LETTER_SINK * amp * press,
  }
}
