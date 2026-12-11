import { describe, expect, test } from 'bun:test'
import { FLOW, type Grain, NORMAL, SPEED, sandRipple, stepGrain, WAVELENGTH } from './sand-ripple'

const grain = (): Grain => ({ x: 100, y: 100, press: 0, ox: 0, oy: 0, vx: 0, vy: 0 })

describe('sand ripple', () => {
  test('ripples travel up and to the right, crests run across that', () => {
    expect(FLOW.x).toBeGreaterThan(0)
    expect(FLOW.y).toBeLessThan(0)
    expect(FLOW.x * NORMAL.x + FLOW.y * NORMAL.y).toBeCloseTo(0)
  })

  test('dots between crests stay faint, dots on a crest are bright', () => {
    let low = 1
    let high = 0
    for (let step = 0; step < WAVELENGTH; step += 1) {
      const { show } = sandRipple(FLOW.x * step, FLOW.y * step, 0)
      low = Math.min(low, show)
      high = Math.max(high, show)
    }
    expect(low).toBeGreaterThan(0)
    expect(low).toBeLessThan(0.15)
    expect(high).toBeGreaterThan(0.7)
  })

  test('the pattern moves along the flow over time', () => {
    const now = sandRipple(200, 300, 0)
    const shifted = sandRipple(200 + FLOW.x * SPEED, 300 + FLOW.y * SPEED, 1)
    expect(shifted.show).toBeCloseTo(now.show)
    expect(sandRipple(200, 300, 0.7).show).not.toBeCloseTo(now.show)
  })

  test('a grain under the pointer dents, then springs back after release', () => {
    const g = grain()
    for (let i = 0; i < 30; i += 1) stepGrain(g, { x: 110, y: 100 }, 1 / 60)
    expect(g.press).toBeGreaterThan(0.5)
    expect(g.oy).toBeGreaterThan(0)
    for (let i = 0; i < 240; i += 1) stepGrain(g, null, 1 / 60)
    expect(g.press).toBeLessThan(0.01)
    expect(Math.abs(g.ox) + Math.abs(g.oy)).toBeLessThan(0.05)
  })

  test('a grain far from the pointer does not move', () => {
    const g = grain()
    stepGrain(g, { x: 400, y: 400 }, 1 / 60)
    expect(g.press).toBe(0)
    expect(g.ox).toBe(0)
  })
})
