import { describe, expect, test } from 'bun:test'
import {
  applyGlobeDrag,
  buildEarthSandParticles,
  buildMarkerKey,
  DEFAULT_GLOBE_MARKERS,
  type GlobeMarker,
  geoToUnit3D,
  isEarthLand,
  projectGlobePoint,
  replaceBeaconGrains,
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

  test('supports default hubs, custom markers, empty markers, and in-place marker replacement', () => {
    const defaults = buildEarthSandParticles()
    const defaultBeacons = defaults.filter((g) => g.beacon)
    expect(defaultBeacons.length).toBe(DEFAULT_GLOBE_MARKERS.length)
    expect(defaultBeacons.every((g) => !g.label)).toBe(true)

    const custom: readonly GlobeMarker[] = [
      { lat: 37.77, lon: -122.42, label: 'SF' },
      { lat: 51.5, lon: -0.1, label: '  London  ' },
    ]
    const withCustom = buildEarthSandParticles(custom)
    const customBeacons = withCustom.filter((g) => g.beacon)
    expect(customBeacons.length).toBe(2)
    expect(customBeacons[0]?.label).toBe('SF')
    expect(customBeacons[1]?.label).toBe('London')
    const [sx, sy, sz] = geoToUnit3D(-122.42, 37.77)
    expect(customBeacons[0]?.ox).toBeCloseTo(sx, 6)
    expect(customBeacons[0]?.oy).toBeCloseTo(sy, 6)
    expect(customBeacons[0]?.oz).toBeCloseTo(sz, 6)

    const empty = buildEarthSandParticles([])
    expect(empty.filter((g) => g.beacon).length).toBe(0)

    const firstLand = withCustom.find((g) => !g.beacon)
    replaceBeaconGrains(withCustom, [{ lat: 35.7, lon: 139.7, label: 'Tokyo' }])
    expect(withCustom.find((g) => !g.beacon)).toBe(firstLand)
    const replaced = withCustom.filter((g) => g.beacon)
    expect(replaced.length).toBe(1)
    expect(replaced[0]?.label).toBe('Tokyo')

    expect(buildMarkerKey()).toBe('__default__')
    expect(buildMarkerKey([])).not.toBe(buildMarkerKey())
    expect(buildMarkerKey([{ lat: 1, lon: 2, label: ' A ' }])).toBe(
      buildMarkerKey([{ lat: 1, lon: 2, label: 'A' }]),
    )
  })
})
