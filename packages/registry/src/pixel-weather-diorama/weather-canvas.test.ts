import { describe, expect, test } from 'bun:test'
import { DIORAMA_HEIGHT, DIORAMA_WIDTH, WEATHER_PRESETS } from './weather-canvas'
import {
  convertTemperature,
  convertWindSpeed,
  resolveWeatherReadout,
  temperatureUnitSymbol,
  windUnitLabel,
} from './weather-format'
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

  test('converts temperature and wind speed cleanly between C and F', () => {
    expect(convertTemperature(24, 'C')).toBe(24)
    expect(convertTemperature(24, 'F')).toBe(75)
    expect(convertTemperature(-2, 'F')).toBe(28)
    expect(convertTemperature(0, 'F')).toBe(32)
    expect(temperatureUnitSymbol('C')).toBe('°C')
    expect(temperatureUnitSymbol('F')).toBe('°F')

    expect(convertWindSpeed(12, 'C')).toBe(12)
    expect(convertWindSpeed(12, 'F')).toBe(7)
    expect(convertWindSpeed(22, 'F')).toBe(14)
    expect(convertWindSpeed(0, 'F')).toBe(0)
    expect(windUnitLabel('C')).toBe('km/h')
    expect(windUnitLabel('F')).toBe('mph')
  })

  test('resolves readout from API overrides, zero values, controlled weather, and preset fallbacks', () => {
    expect(
      resolveWeatherReadout({
        weather: 'sunny',
        defaultWeather: 'sunny',
        isControlled: false,
        unit: 'C',
      }),
    ).toEqual({
      displayTemp: 24,
      tempUnit: '°C',
      displayHumidity: 58,
      displayWind: 12,
      windUnit: 'km/h',
    })

    expect(
      resolveWeatherReadout({
        weather: 'rain',
        defaultWeather: 'sunny',
        isControlled: true,
        tempOverride: 10,
        humidity: 0,
        windKmh: 20,
        unit: 'F',
      }),
    ).toEqual({
      displayTemp: 50,
      tempUnit: '°F',
      displayHumidity: 0,
      displayWind: 12,
      windUnit: 'mph',
    })

    expect(
      resolveWeatherReadout({
        weather: 'snow',
        defaultWeather: 'sunny',
        isControlled: false,
        tempOverride: 30,
        humidity: 65,
        windKmh: 0,
        unit: 'F',
      }),
    ).toEqual({
      displayTemp: 28,
      tempUnit: '°F',
      displayHumidity: 65,
      displayWind: 0,
      windUnit: 'mph',
    })
  })
})
