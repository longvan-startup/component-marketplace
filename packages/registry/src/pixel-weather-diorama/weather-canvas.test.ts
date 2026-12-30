import { describe, expect, test } from 'bun:test'
import { DIORAMA_HEIGHT, DIORAMA_WIDTH, WEATHER_PRESETS } from './weather-canvas'
import { bayerThreshold, sampleDitheredRamp } from './weather-palettes'

describe('pixel-weather-diorama presets and dithering', () => {
  test('defines all four 16-bit weather states with distinct palettes and temperatures', () => {
    expect(Object.keys(WEATHER_PRESETS)).toEqual(['sunny', 'rain', 'night', 'snow'])
    expect(DIORAMA_WIDTH).toBe(160)
    expect(DIORAMA_HEIGHT).toBe(90)
    expect(WEATHER_PRESETS.snow.tempC).toBeLessThan(0)
    expect(WEATHER_PRESETS.sunny.tempC).toBeGreaterThan(WEATHER_PRESETS.rain.tempC)
  })

  test('bayer ordered dithering alternates between adjacent ramp stops', () => {
    const stops = WEATHER_PRESETS.sunny.skyStops
    const low = bayerThreshold(0, 0)
    const high = bayerThreshold(3, 3)
    expect(low).toBeGreaterThan(0)
    expect(high).toBeLessThan(1)
    expect(low).not.toBe(high)
    const s0 = sampleDitheredRamp(stops, 0, 0, 0)
    const s1 = sampleDitheredRamp(stops, 1, 3, 3)
    expect(s0).toEqual(stops[0] ?? [0, 0, 0])
    expect(s1).toEqual(stops[stops.length - 1] ?? [0, 0, 0])
  })
})
