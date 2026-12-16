import { describe, expect, test } from 'bun:test'
import {
  applyGlobeDrag,
  buildEarthSandParticles,
  isEarthLand,
  projectGlobePoint,
} from './earth-landmass'

describe('sand-earth-globe real landmasses', () => {
  test('recognizes real continents and open oceans accurately', () => {
    expect(isEarthLand(106.7, 15.0)).toBe(true) // Vietnam / SE Asia
    expect(isEarthLand(20.0, 0.0)).toBe(true) // Central Africa
    expect(isEarthLand(134.0, -25.0)).toBe(true) // Australia
    expect(isEarthLand(-100.0, 40.0)).toBe(true) // North America
    expect(isEarthLand(-60.0, -15.0)).toBe(true) // South America
    expect(isEarthLand(-140.0, 0.0)).toBe(false) // Mid-Pacific Ocean
    expect(isEarthLand(-30.0, 25.0)).toBe(false) // Mid-Atlantic Ocean
  })

  test('builds dense continental sand grains plus subtle ocean points', () => {
    const grains = buildEarthSandParticles()
    const landCount = grains.filter((g) => g.land).length
    const oceanCount = grains.filter((g) => !g.land).length
    expect(landCount).toBeGreaterThan(1200)
    expect(oceanCount).toBeGreaterThan(200)
  })

  test('pointer drag moves the front surface in the exact hand direction (left=left, up=up)', () => {
    const left = applyGlobeDrag(0, 0, -40, 0)
    expect(projectGlobePoint(0, 0, 1, left.rotY, left.rotX).x1).toBeLessThan(0)
    const right = applyGlobeDrag(0, 0, 40, 0)
    expect(projectGlobePoint(0, 0, 1, right.rotY, right.rotX).x1).toBeGreaterThan(0)
    const up = applyGlobeDrag(0, 0, 0, -40)
    expect(projectGlobePoint(0, 0, 1, up.rotY, up.rotX).y2).toBeLessThan(0)
    const down = applyGlobeDrag(0, 0, 0, 40)
    expect(projectGlobePoint(0, 0, 1, down.rotY, down.rotX).y2).toBeGreaterThan(0)
  })
})
