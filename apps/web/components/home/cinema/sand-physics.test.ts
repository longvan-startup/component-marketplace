import { describe, expect, test } from 'bun:test'
import { SAND_HEIGHT, SAND_WIDTH } from './sand-colors'
import { type SandPayload, SandSimulation } from './sand-physics'

function encodeSampleGrain(
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a4: number,
): string {
  const bytes = new Uint8Array(6)
  const packed = ((x & 1023) << 14) | ((y & 1023) << 4) | (a4 & 15)
  bytes[0] = (packed >>> 16) & 255
  bytes[1] = (packed >>> 8) & 255
  bytes[2] = packed & 255
  bytes[3] = r
  bytes[4] = g
  bytes[5] = b
  return Buffer.from(bytes).toString('base64')
}

describe('sand simulation', () => {
  const payload: SandPayload = {
    c1: 1,
    c2: 1,
    b1: encodeSampleGrain(500, 500, 240, 180, 120, 15),
    b2: encodeSampleGrain(500, 500, 90, 110, 220, 15),
  }

  test('unpacks portraits, settles in static mode, and reacts to disperse', () => {
    const sim = new SandSimulation(payload, true)
    expect(sim.count).toBe(2)

    const buf = new Uint8ClampedArray(SAND_WIDTH * SAND_HEIGHT * 4)
    sim.rebuildColors('photo', false)
    const settledInitially = sim.stepAndRender(buf, { x: 0, y: 0, active: false }, false)
    expect(settledInitially).toBe(false)

    sim.disperse()
    const movingAfterDisperse = sim.stepAndRender(buf, { x: 0, y: 0, active: false }, false)
    expect(movingAfterDisperse).toBe(true)
  })

  test('renders distinct backdrop shades for light and dark themes', () => {
    const sim = new SandSimulation(payload, true)
    sim.rebuildColors('violet', false)
    const darkBuf = new Uint8ClampedArray(SAND_WIDTH * SAND_HEIGHT * 4)
    sim.stepAndRender(darkBuf, { x: 0, y: 0, active: false }, false)

    sim.rebuildColors('violet', true)
    const lightBuf = new Uint8ClampedArray(SAND_WIDTH * SAND_HEIGHT * 4)
    sim.stepAndRender(lightBuf, { x: 0, y: 0, active: false }, true)

    // Top-left corner pixel reflects dark obsidian vs light alabaster studio backdrop
    expect(darkBuf[0]).toBeLessThan(30)
    expect(lightBuf[0]).toBeGreaterThan(220)
  })

  test('keeps bright photo highlights clearly separated on a light backdrop', () => {
    const sim = new SandSimulation(payload, true)
    sim.rebuildColors('photo', true)
    const lightBuf = new Uint8ClampedArray(SAND_WIDTH * SAND_HEIGHT * 4)
    sim.stepAndRender(lightBuf, { x: 0, y: 0, active: false }, true)

    // Grain 1 placed at left portrait center (x = 74 + 0.5*664 = 406, y = 28 + 0.5*664 = 360)
    const offset = (360 * SAND_WIDTH + 406) * 4
    const bgLuma = 0.3 * (lightBuf[0] ?? 0) + 0.59 * (lightBuf[1] ?? 0) + 0.11 * (lightBuf[2] ?? 0)
    const grainLuma =
      0.3 * (lightBuf[offset] ?? 255) +
      0.59 * (lightBuf[offset + 1] ?? 255) +
      0.11 * (lightBuf[offset + 2] ?? 255)
    expect(bgLuma - grainLuma).toBeGreaterThan(60)
  })
})
