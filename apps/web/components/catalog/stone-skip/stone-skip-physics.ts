export const STONE_SCENE = {
  width: 480,
  height: 300,
  rest: { x: 112, y: 137 },
  waterStart: 142,
  waterLine: 154,
} as const

export interface StonePoint {
  x: number
  y: number
}

export interface StoneFrame extends StonePoint {
  rotation: number
}

export interface StoneImpact extends StonePoint {
  progress: number
  /** true when the stone skipped off the water here, false where it sank */
  bounce: boolean
}

export interface StoneFlight {
  frames: StoneFrame[]
  impacts: StoneImpact[]
  duration: number
  /** how many times the stone skipped */
  skips: number
}

const STEP = 1 / 60
const GRAVITY = 520
const MAX_FRAMES = 180
const RIPPLE_TAIL_FRAMES = 36

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function clampStonePull(pointer: StonePoint, maxPull = 82): StonePoint {
  const dx = Math.min(pointer.x - STONE_SCENE.rest.x, 0)
  const dy = pointer.y - STONE_SCENE.rest.y
  const distance = Math.hypot(dx, dy)
  const scale = distance > maxPull ? maxPull / distance : 1
  return {
    x: STONE_SCENE.rest.x + dx * scale,
    y: STONE_SCENE.rest.y + dy * scale,
  }
}

export function simulateStoneThrow(pull: StonePoint, power = 100, maxSkips = 2): StoneFlight {
  const multiplier = clamp(power, 50, 160) / 100
  const skipsAllowed = Math.round(clamp(maxSkips, 0, 4))
  let x: number = STONE_SCENE.rest.x
  let y: number = STONE_SCENE.rest.y
  let vx = Math.max(120, (STONE_SCENE.rest.x - pull.x) * 3.4) * multiplier
  let vy = (STONE_SCENE.rest.y - pull.y) * 3.4 * multiplier
  let remainingSkips = skipsAllowed
  let rotation = 0
  let terminal = false
  const frames: StoneFrame[] = [{ x, y, rotation }]
  const impactIndexes: Array<{ index: number; x: number; bounce: boolean }> = []

  for (let index = 1; index <= MAX_FRAMES && !terminal; index += 1) {
    const previousY = y
    x += vx * STEP
    y += vy * STEP
    vy += GRAVITY * STEP
    rotation += vx * STEP * 0.035

    if (
      x >= STONE_SCENE.waterStart &&
      previousY < STONE_SCENE.waterLine &&
      y >= STONE_SCENE.waterLine
    ) {
      const bounce = remainingSkips > 0 && vx > 76 && Math.abs(vy / vx) < 0.9
      impactIndexes.push({ index: frames.length, x, bounce })
      if (bounce) {
        y = STONE_SCENE.waterLine - 2
        vy = -Math.max(88, Math.abs(vy) * 0.48)
        vx *= 0.78
        remainingSkips -= 1
      } else {
        y = STONE_SCENE.waterLine + 14
        terminal = true
      }
    }

    frames.push({ x, y, rotation })
    if (x > STONE_SCENE.width + 12 || y > STONE_SCENE.height - 12) terminal = true
  }

  if (impactIndexes.length === 0) {
    const xAtImpact = Math.min(STONE_SCENE.width - 20, Math.max(STONE_SCENE.waterStart + 8, x))
    x = xAtImpact
    y = STONE_SCENE.waterLine + 14
    frames.push({ x, y, rotation })
    impactIndexes.push({ index: frames.length - 1, x, bounce: false })
  }

  const last = frames.at(-1)
  if (last) {
    for (let index = 0; index < RIPPLE_TAIL_FRAMES; index += 1) {
      frames.push({ x: last.x, y: last.y, rotation: last.rotation })
    }
  }

  const lastFrameIndex = Math.max(1, frames.length - 1)
  return {
    frames,
    impacts: impactIndexes.map((impact) => ({
      x: impact.x,
      y: STONE_SCENE.waterLine,
      progress: impact.index / lastFrameIndex,
      bounce: impact.bounce,
    })),
    duration: frames.length * STEP,
    skips: impactIndexes.filter((impact) => impact.bounce).length,
  }
}

export function sampleStoneFlight(frames: readonly StoneFrame[], progress: number): StoneFrame {
  const position = clamp(progress, 0, 1) * (frames.length - 1)
  const index = Math.floor(position)
  const from = frames[index] ?? frames[0] ?? { ...STONE_SCENE.rest, rotation: 0 }
  const to = frames[Math.min(index + 1, frames.length - 1)] ?? from
  const mix = position - index
  return {
    x: from.x + (to.x - from.x) * mix,
    y: from.y + (to.y - from.y) * mix,
    rotation: from.rotation + (to.rotation - from.rotation) * mix,
  }
}

/**
 * The path a throw from `pull` would take, for the aiming guide: points every
 * few frames up to where the stone sinks, and every point where it touches water.
 */
export function predictStonePath(
  pull: StonePoint,
  power = 100,
  maxSkips = 2,
): { points: StonePoint[]; impacts: StoneImpact[] } {
  const flight = simulateStoneThrow(pull, power, maxSkips)
  const last = flight.impacts.at(-1)
  const end = last
    ? Math.round(last.progress * (flight.frames.length - 1))
    : flight.frames.length - 1
  const points = flight.frames
    .slice(0, end + 1)
    .filter((_, index) => index % 3 === 0)
    .map(({ x, y }) => ({ x, y }))
  return { points, impacts: flight.impacts }
}
