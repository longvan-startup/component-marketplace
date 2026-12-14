import { describe, expect, test } from 'bun:test'
import { castPondDrop, createPondSim, renderPondImage, stepPondWave } from './pond-wave-engine'

describe('still-pond-ripple 2D wave physics', () => {
  test('propagates dropped ripples cleanly and settles back to rest', () => {
    const sim = createPondSim(64, 48)
    castPondDrop(sim, 0.5, 0.5, 160, 4)
    expect(stepPondWave(sim, 94)).toBe(true)
    let active = true
    for (let i = 0; i < 240; i += 1) active = stepPondWave(sim, 90)
    expect(active).toBe(false)
  })

  test('renders opaque RGBA pixels with refracted riverbed tones', () => {
    const sim = createPondSim(32, 24)
    castPondDrop(sim, 0.5, 0.5, 140, 3)
    stepPondWave(sim, 96)
    const out = new Uint8ClampedArray(32 * 24 * 4)
    renderPondImage(sim, out, 18)
    expect(out[3]).toBe(255)
    expect(out[2] ?? 0).toBeGreaterThan(0)
  })
})
