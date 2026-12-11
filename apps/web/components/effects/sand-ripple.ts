/* Sand ripples drawn with dots: bright, slightly bunched crests that curve like
   wind marks on sand and travel up and to the right, as in the sketch. Pure maths
   so it can be tested; the canvas lives in sand-dots.tsx. */

/* The ripples travel up and to the right, 40 degrees above the horizontal (canvas
   y grows downward). A crest runs across that, along the normal. */
const ANGLE = (-40 * Math.PI) / 180
export const FLOW = { x: Math.cos(ANGLE), y: Math.sin(ANGLE) }
export const NORMAL = { x: -FLOW.y, y: FLOW.x }

/* distance from one crest to the next, in px */
export const WAVELENGTH = 78
/* how fast the crests travel, in px per second */
export const SPEED = 24
/* crests are not straight: they bend by this much every BEND px along the crest */
const CURVE = 16
const BEND = 260
/* how far a grain is carried toward the crest, in px */
const CARRY = 2.2
/* dots between crests stay faintly visible, so the sand never disappears */
const TROUGH = 0.07
const CREST = 0.8

export type Ripple = { show: number; dx: number; dy: number; size: number }

/* The ripple at a point of the panel: how visible the dot there is (0 to 1), how
   far it is carried, and how much it grows on a crest. */
export function sandRipple(x: number, y: number, time: number): Ripple {
  const along = x * FLOW.x + y * FLOW.y
  const across = x * NORMAL.x + y * NORMAL.y
  const bent = along + CURVE * Math.sin((across / BEND) * Math.PI * 2)
  const phase = ((bent - time * SPEED) / WAVELENGTH) * Math.PI * 2
  /* cubed, so a crest is a thin bright line and the slope between is wide and dim */
  const crest = ((1 + Math.sin(phase)) / 2) ** 3
  const carry = CARRY * Math.cos(phase)
  return {
    show: TROUGH + (CREST - TROUGH) * crest,
    dx: FLOW.x * carry,
    dy: FLOW.y * carry,
    size: 0.8 + 0.5 * crest,
  }
}

/* A pressable grain: its dent and how visible the press makes it. */
export type Grain = {
  x: number
  y: number
  press: number
  ox: number
  oy: number
  vx: number
  vy: number
}

const PRESS_RADIUS = 56
const PULL = 2.5
const SINK = 3
const SPRING_K = 320
const SPRING_C = 15

/* One step of the pointer dent, the same feel as the hero dots: a grain under the
   pointer is pulled toward it and sinks, then springs back when released. */
export function stepGrain(grain: Grain, pointer: { x: number; y: number } | null, dt: number) {
  let tx = 0
  let ty = 0
  let target = 0
  if (pointer) {
    const dx = pointer.x - grain.x
    const dy = pointer.y - grain.y
    const d2 = dx * dx + dy * dy
    if (d2 < PRESS_RADIUS * PRESS_RADIUS) {
      const f = 1 - d2 / (PRESS_RADIUS * PRESS_RADIUS)
      target = f * f
      const dist = Math.sqrt(d2) || 1
      tx = (dx / dist) * PULL * target
      ty = (dy / dist) * PULL * target + SINK * target
    }
  }
  grain.press += (target - grain.press) * Math.min(1, dt * 14)
  grain.vx += (SPRING_K * (tx - grain.ox) - SPRING_C * grain.vx) * dt
  grain.vy += (SPRING_K * (ty - grain.oy) - SPRING_C * grain.vy) * dt
  grain.ox += grain.vx * dt
  grain.oy += grain.vy * dt
}
