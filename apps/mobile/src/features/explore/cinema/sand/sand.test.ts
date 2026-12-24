import { describe, expect, test } from 'bun:test'
import payload from '../../../../../assets/sand-portraits.json'
import { decodeGrains, GRAIN_STRIDE, grainColor, SAND, splatPixels } from './sand-data'
import { disperse, scatter, stepSand } from './sand-physics'

const away = { x: -999, y: -999, active: false }

describe('sand data', () => {
  test('decodes all 14,583 grains inside the stage', () => {
    const grains = decodeGrains(payload)
    expect(grains.length / GRAIN_STRIDE).toBe(14583)
    for (let i = 0; i < grains.length; i += GRAIN_STRIDE) {
      expect(grains[i]).toBeLessThan(SAND.width)
      expect(grains[i + 1]).toBeLessThan(SAND.height)
    }
  })

  test('photo grains keep their colour on dark and turn to ink on light', () => {
    expect(grainColor('photo', false, 255, 0, 51, 0.5, 0.3)).toEqual([1, 0, 0.2, 0.5])
    const [r] = grainColor('photo', true, 255, 255, 255, 0.5, 1)
    expect(r).toBeCloseTo(186 / 255, 3)
  })

  test('the splat strip is solid at its centre', () => {
    expect(splatPixels()[(3 * 28 + 3) * 4]).toBe(255)
  })
})

describe('sand physics', () => {
  test('dispersed grains return home and the loop can stop', () => {
    const home = [100, 100, 300, 200]
    const state = scatter(home, true)
    disperse(state)
    let frames = 0
    while (stepSand(home, state, away, () => {}) && frames < 600) frames += 1
    expect(frames).toBeGreaterThan(5)
    expect(frames).toBeLessThan(600)
    expect(state).toEqual([100, 100, 0, 0, 300, 200, 0, 0])
  })

  test('a finger pushes only the grains around it', () => {
    const home = [100, 100, 900, 600]
    const state = scatter(home, true)
    stepSand(home, state, { x: 90, y: 100, active: true }, () => {})
    expect(state[0]).toBeGreaterThan(100)
    expect(state.slice(4)).toEqual([900, 600, 0, 0])
  })
})
