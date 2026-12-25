/** Grain physics of the web SandSimulation, skipping grains that already rest. */
const RADIUS = 124
const PUSH = 10.5
const SPRING = 0.11
const DAMPING = 0.78
const REST = 0.04

/** Fresh state: x, y, vx, vy per grain, scattered up to 22px from home. */
export const STATE_STRIDE = 4

export function scatter(home: readonly number[], still: boolean): number[] {
  'worklet'
  const state: number[] = []
  for (let i = 0; i < home.length; i += 2) {
    const jitter = still ? 0 : 44
    state.push(
      (home[i] as number) + (Math.random() - 0.5) * jitter,
      (home[i + 1] as number) + (Math.random() - 0.5) * jitter,
      0,
      0,
    )
  }
  return state
}

export function disperse(state: number[]): void {
  'worklet'
  for (let i = 0; i < state.length; i += STATE_STRIDE) {
    const angle = Math.random() * Math.PI * 2
    const speed = 12 + Math.random() * 34
    state[i + 2] = (state[i + 2] as number) + Math.cos(angle) * speed
    state[i + 3] = (state[i + 3] as number) + Math.sin(angle) * speed
  }
}

/** One 60Hz step. Calls `place` for every grain that moved; false once all rest. */
export function stepSand(
  home: readonly number[],
  state: number[],
  touch: { x: number; y: number; active: boolean },
  place: (grain: number, x: number, y: number) => void,
): boolean {
  'worklet'
  let moving = false
  const count = home.length / 2
  for (let i = 0; i < count; i += 1) {
    const s = i * STATE_STRIDE
    const hx = home[i * 2] as number
    const hy = home[i * 2 + 1] as number
    let x = state[s] as number
    let y = state[s + 1] as number
    let vx = state[s + 2] as number
    let vy = state[s + 3] as number
    const dx = x - touch.x
    const dy = y - touch.y
    const near = touch.active && dx < RADIUS && dx > -RADIUS && dy < RADIUS && dy > -RADIUS
    if (!near && vx === 0 && vy === 0 && x === hx && y === hy) continue

    if (near) {
      const d2 = dx * dx + dy * dy
      if (d2 < RADIUS * RADIUS && d2 > 0.25) {
        const d = Math.sqrt(d2)
        const f = (1 - d / RADIUS) * PUSH
        vx += (dx / d) * f - (dy / d) * f * 0.25 + (Math.random() - 0.5) * 1.4
        vy += (dy / d) * f + (dx / d) * f * 0.25 + (Math.random() - 0.5) * 1.4
      }
    }
    vx = (vx + (hx - x) * SPRING) * DAMPING
    vy = (vy + (hy - y) * SPRING) * DAMPING
    x += vx
    y += vy
    if (
      Math.abs(hx - x) < REST &&
      Math.abs(hy - y) < REST &&
      Math.abs(vx) < REST &&
      Math.abs(vy) < REST
    ) {
      x = hx
      y = hy
      vx = 0
      vy = 0
    } else {
      moving = true
    }
    state[s] = x
    state[s + 1] = y
    state[s + 2] = vx
    state[s + 3] = vy
    place(i, x, y)
  }
  return moving
}
