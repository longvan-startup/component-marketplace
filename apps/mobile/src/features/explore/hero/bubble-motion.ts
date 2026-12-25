/** Hero bubble settings and drift path. Same numbers as the web hero-bubble-motion. */
import { VIOLET } from '../../../theme/scale'

export interface Bubble {
  id: string
  size: number
  left: number
  top: number
  color: string
  rotate: number
  rotateDelta: number
  rotateDuration: number
  pulseDuration: number
  pulseOffset: number
  pulseMax: number
  blur: number
  speed: number
  /* the part of the hero's height it may drift in, in percent from the top */
  zoneTop: number
  zoneBottom: number
}

const BUBBLE_COLORS = [VIOLET[300], VIOLET[400], VIOLET[500]] as const
const BUBBLE_COUNT = 5

/* Narrower than FULL_WIDTH the blocks shrink with the hero. On a phone each one also
   keeps to its own band of the height, so that they never pile up into one blob. */
const FULL_WIDTH = 900
const SCALE_MIN = 0.45
const PHONE_WIDTH = 640
const BLUR = 16
const BLUR_MIN = 10

const SPEED_MIN = 30
const SPEED_MAX = 50
const TURN_WAIT_MIN = 1.5
const TURN_WAIT_MAX = 4.5
const TURN_MAX = 1.4
export const STEP_S = 1.5
export const PATH_S = 36

type Random = () => number

const between = (random: Random, min: number, max: number) => min + random() * (max - min)

export function makeBubbles(heroWidth: number, random: Random = Math.random): Bubble[] {
  const slot = 100 / BUBBLE_COUNT
  const scale = Math.min(1, Math.max(SCALE_MIN, heroWidth / FULL_WIDTH))
  const phone = heroWidth < PHONE_WIDTH
  return Array.from({ length: BUBBLE_COUNT }, (_, index) => {
    const sign = index % 2 === 0 ? 1 : -1
    return {
      id: `bubble-${index}`,
      size: between(random, 155, 250) * scale,
      left: phone
        ? between(random, 0, 25) + (index % 2) * 45
        : index * slot + between(random, 0, slot * 0.6) - slot * 0.3,
      top: phone ? index * slot + between(random, 0, 4) : between(random, -10, 75),
      color: BUBBLE_COLORS[Math.floor(random() * BUBBLE_COLORS.length)] ?? VIOLET[400],
      rotate: Math.round(sign * between(random, 8, 24)),
      rotateDelta: Math.round(-sign * between(random, 10, 18)),
      rotateDuration: between(random, 10, 16),
      pulseDuration: between(random, 4, 6),
      pulseOffset: between(random, 0, 6),
      pulseMax: between(random, 1.05, 1.15),
      blur: Math.max(BLUR_MIN, BLUR * scale),
      speed: between(random, SPEED_MIN, SPEED_MAX) * scale,
      zoneTop: phone ? Math.max(0, index * slot - 5) : 0,
      zoneBottom: phone ? Math.min(100, (index + 1) * slot + 5) : 100,
    }
  })
}

/**
 * Offsets from the start position, one [x, y] pair per STEP_S, starting at 0,0.
 * The bubble keeps one speed, turns now and then, and bounces off the edges.
 */
export function driftOffsets(
  width: number,
  height: number,
  bubble: Bubble,
  random: Random = Math.random,
): number[] {
  const startX = (bubble.left / 100) * width
  const startY = (bubble.top / 100) * height
  const { speed } = bubble
  const angle = random() * Math.PI * 2
  let vx = Math.cos(angle) * speed
  let vy = Math.sin(angle) * speed
  let x = startX
  let y = startY
  let turnIn = between(random, TURN_WAIT_MIN, TURN_WAIT_MAX)
  const maxX = Math.max(0, width - bubble.size)
  const minY = (bubble.zoneTop / 100) * height
  const maxY = Math.max(minY, (bubble.zoneBottom / 100) * height - bubble.size)
  const offsets = [0, 0]
  for (let t = 0; t < PATH_S; t += STEP_S) {
    turnIn -= STEP_S
    if (turnIn <= 0) {
      const heading = Math.atan2(vy, vx) + between(random, -TURN_MAX, TURN_MAX)
      vx = Math.cos(heading) * speed
      vy = Math.sin(heading) * speed
      turnIn = between(random, TURN_WAIT_MIN, TURN_WAIT_MAX)
    }
    x += vx * STEP_S
    y += vy * STEP_S
    if (x < 0) {
      x = -x
      vx = Math.abs(vx)
    } else if (x > maxX) {
      x = 2 * maxX - x
      vx = -Math.abs(vx)
    }
    if (y < minY) {
      y = Math.min(maxY, 2 * minY - y)
      vy = Math.abs(vy)
    } else if (y > maxY) {
      y = Math.max(minY, 2 * maxY - y)
      vy = -Math.abs(vy)
    }
    offsets.push(x - startX, y - startY)
  }
  return offsets
}

/** One axis of the path at `seconds` into it. axis 0 is x, 1 is y. */
export function driftAt(offsets: readonly number[], seconds: number, axis: 0 | 1): number {
  'worklet'
  const last = offsets.length / 2 - 1
  const at = Math.min(last, Math.max(0, seconds / STEP_S))
  const index = Math.min(last - 1, Math.floor(at))
  const from = offsets[index * 2 + axis] ?? 0
  const to = offsets[index * 2 + 2 + axis] ?? 0
  return from + (to - from) * (at - index)
}
