/**
 * Labels, unit conversion helpers, and readout resolution for PixelWeatherDiorama.
 */
import { type PixelWeatherKind, WEATHER_PRESETS } from './weather-palettes'

export type PixelWeatherUnit = 'C' | 'F'

export interface PixelWeatherLabels {
  stageLabel: string
  cityDefault: string
  sunny: string
  rain: string
  night: string
  snow: string
  humidity: string
  wind: string
  hint: string
}

export const DEFAULT_WEATHER_LABELS: PixelWeatherLabels = {
  stageLabel: 'Animated 16-bit pixel-art weather diorama',
  cityDefault: 'Da Lat',
  sunny: 'Sunny',
  rain: 'Rain',
  night: 'Starry',
  snow: 'Snow',
  humidity: 'Humidity',
  wind: 'Wind',
  hint: 'Switch between four Bayer-dithered 160x90 pixel-art skies',
}

export const WEATHER_ORDER: readonly PixelWeatherKind[] = ['sunny', 'rain', 'night', 'snow']

/** Converts Celsius to rounded Fahrenheit when unit is 'F'. */
export function convertTemperature(tempC: number, unit: PixelWeatherUnit): number {
  return unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : tempC
}

/** Returns the display suffix for the active temperature unit. */
export function temperatureUnitSymbol(unit: PixelWeatherUnit): '°C' | '°F' {
  return unit === 'F' ? '°F' : '°C'
}

/** Converts wind speed from km/h to rounded mph when unit is 'F'. */
export function convertWindSpeed(windKmh: number, unit: PixelWeatherUnit): number {
  return unit === 'F' ? Math.round(windKmh * 0.621371) : windKmh
}

/** Returns the display suffix for the active wind speed unit. */
export function windUnitLabel(unit: PixelWeatherUnit): 'km/h' | 'mph' {
  return unit === 'F' ? 'mph' : 'km/h'
}

export interface WeatherReadout {
  displayTemp: number
  tempUnit: '°C' | '°F'
  displayHumidity: number
  displayWind: number
  windUnit: 'km/h' | 'mph'
}

/** Resolves displayed temperature, humidity, and wind from API overrides and preset fallbacks. */
export function resolveWeatherReadout(options: {
  weather: PixelWeatherKind
  defaultWeather: PixelWeatherKind
  isControlled: boolean
  tempOverride?: number
  humidity?: number
  windKmh?: number
  unit: PixelWeatherUnit
}): WeatherReadout {
  const preset = WEATHER_PRESETS[options.weather]
  const rawTempC =
    options.tempOverride !== undefined &&
    (options.isControlled || options.weather === options.defaultWeather)
      ? options.tempOverride
      : preset.tempC
  return {
    displayTemp: convertTemperature(rawTempC, options.unit),
    tempUnit: temperatureUnitSymbol(options.unit),
    displayHumidity: options.humidity ?? preset.humidity,
    displayWind: convertWindSpeed(options.windKmh ?? preset.windKmh, options.unit),
    windUnit: windUnitLabel(options.unit),
  }
}
