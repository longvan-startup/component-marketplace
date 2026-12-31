'use client'

/**
 * Pixel Weather Diorama — Porcelain desk weather frame housing a crisp
 * 160x90 Bayer-dithered 16-bit sky diorama, tabular temperature readout,
 * and four tactile condition keys.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import {
  DIORAMA_HEIGHT,
  DIORAMA_WIDTH,
  type PixelWeatherKind,
  paintPixelWeatherFrame,
} from './weather-canvas'
import {
  DEFAULT_WEATHER_LABELS,
  type PixelWeatherLabels,
  type PixelWeatherUnit,
  resolveWeatherReadout,
  WEATHER_ORDER,
} from './weather-format'
import { WeatherIcon } from './weather-icons'
import './pixel-weather-diorama.css'
import './pixel-weather-readout.css'
import './pixel-weather-controls.css'

export type { PixelWeatherKind } from './weather-canvas'
export type { PixelWeatherLabels, PixelWeatherUnit } from './weather-format'

export interface PixelWeatherDioramaProps {
  city?: string
  weather?: PixelWeatherKind
  onWeatherChange?: (weather: PixelWeatherKind) => void
  defaultWeather?: PixelWeatherKind
  tempOverride?: number
  humidity?: number
  windKmh?: number
  unit?: PixelWeatherUnit
  hideControls?: boolean
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelWeatherLabels>
}

export function PixelWeatherDiorama({
  city,
  weather: controlledWeather,
  onWeatherChange,
  defaultWeather = 'sunny',
  tempOverride,
  humidity,
  windKmh,
  unit = 'C',
  hideControls = false,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: PixelWeatherDioramaProps) {
  const m: PixelWeatherLabels = { ...DEFAULT_WEATHER_LABELS, ...labels }
  const isControlled = controlledWeather !== undefined
  const [internalWeather, setInternalWeather] = useState<PixelWeatherKind>(defaultWeather)
  const weather = isControlled ? controlledWeather : internalWeather
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clockRef = useRef(0)
  const audioRef = useRef<AudioContext | null>(null)
  const weatherRef = useRef(weather)
  weatherRef.current = weather

  useEffect(() => {
    if (!isControlled) setInternalWeather(defaultWeather)
  }, [defaultWeather, isControlled])

  useEffect(() => {
    if (isControlled || !autoplayTick) return
    setInternalWeather(WEATHER_ORDER[autoplayTick % WEATHER_ORDER.length] ?? 'sunny')
  }, [autoplayTick, isControlled])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false
    paintPixelWeatherFrame(ctx, canvas.width, canvas.height, weather, clockRef.current)
  }, [weather])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false
    if (prefersReducedMotion()) return
    const loop = createFrameLoop((dt) => {
      clockRef.current += Math.min(dt, 0.05)
      paintPixelWeatherFrame(ctx, canvas.width, canvas.height, weatherRef.current, clockRef.current)
    })
    loop.wake()
    return () => loop.sleep()
  }, [])

  const { displayTemp, tempUnit, displayHumidity, displayWind, windUnit } = resolveWeatherReadout({
    weather,
    defaultWeather,
    isControlled,
    tempOverride,
    humidity,
    windKmh,
    unit,
  })
  const displayCity = city ?? m.cityDefault
  const labelFor = (k: PixelWeatherKind) =>
    k === 'sunny' ? m.sunny : k === 'rain' ? m.rain : k === 'night' ? m.night : m.snow
  const activeLabel = labelFor(weather)
  const selectWeather = (next: PixelWeatherKind) => {
    if (!isControlled) setInternalWeather(next)
    onWeatherChange?.(next)
    playTactileClick(audioRef, 'on')
  }

  return (
    <section
      data-theme={theme}
      aria-label={m.stageLabel}
      className={bare ? 'pwd-root' : 'pwd-root pwd-root--frame'}
    >
      <div className="pwd-bezel">
        <div className="pwd-viewport">
          <canvas
            ref={canvasRef}
            width={DIORAMA_WIDTH}
            height={DIORAMA_HEIGHT}
            role="img"
            aria-label={`${displayCity}, ${activeLabel}, ${displayTemp}${tempUnit}`}
            className="pwd-canvas"
          />
        </div>
      </div>

      <div className="pwd-readout">
        <div className="pwd-primary">
          <div className="pwd-temp">
            <span>{displayTemp}</span>
            <span className="pwd-temp-unit">{tempUnit}</span>
          </div>
          <div className="pwd-meta">
            <p className="pwd-city">{displayCity}</p>
            <p className="pwd-condition">
              <span className={`pwd-condition-pip pwd-weather-${weather}`} aria-hidden="true" />
              <span>{activeLabel}</span>
            </p>
          </div>
        </div>

        <div className="pwd-stats">
          <div className="pwd-stat">
            <span className="pwd-stat-label">{m.humidity}</span>
            <span className="pwd-stat-value">{displayHumidity}%</span>
          </div>
          <div className="pwd-stat">
            <span className="pwd-stat-label">{m.wind}</span>
            <span className="pwd-stat-value">
              {displayWind} {windUnit}
            </span>
          </div>
        </div>
      </div>

      {!hideControls && (
        <fieldset className="pwd-tray" aria-label={`${m.sunny}, ${m.rain}, ${m.night}, ${m.snow}`}>
          {WEATHER_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={weather === k}
              onClick={() => selectWeather(k)}
              className={`pwd-tab pwd-weather-${k}`}
            >
              <WeatherIcon kind={k} className="pwd-tab-icon" />
              <span className="pwd-tab-label">{labelFor(k)}</span>
            </button>
          ))}
        </fieldset>
      )}
    </section>
  )
}
