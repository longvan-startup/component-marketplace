'use client'

/**
 * Pixel Weather Diorama — Crisp 160x90 16-bit Bayer-dithered pixel-art weather
 * card with sculpted rim-lit clouds, aurora skies, ringed planet, lantern cabin,
 * and stepped pixel HUD framing.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { playTactileClick } from '../_shared/tactile-click'
import {
  DIORAMA_HEIGHT,
  DIORAMA_WIDTH,
  type PixelWeatherKind,
  paintPixelWeatherFrame,
  WEATHER_PRESETS,
} from './weather-canvas'

export type { PixelWeatherKind } from './weather-canvas'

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

const DEFAULT_LABELS: PixelWeatherLabels = {
  stageLabel: 'Animated 16-bit pixel-art weather diorama card',
  cityDefault: 'Da Lat',
  sunny: 'Sunny',
  rain: 'Rain',
  night: 'Aurora',
  snow: 'Snow',
  humidity: 'Humidity',
  wind: 'Wind',
  hint: 'Switch between four Bayer-dithered 160x90 pixel-art skies',
}

const WEATHER_ORDER: readonly PixelWeatherKind[] = ['sunny', 'rain', 'night', 'snow']

export function PixelWeatherDiorama({
  city,
  defaultWeather = 'sunny',
  tempOverride,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  city?: string
  defaultWeather?: PixelWeatherKind
  tempOverride?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelWeatherLabels>
}) {
  const m: PixelWeatherLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const [weather, setWeather] = useState<PixelWeatherKind>(defaultWeather)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clockRef = useRef(0)
  const audioRef = useRef<AudioContext | null>(null)
  const weatherRef = useRef(weather)
  weatherRef.current = weather

  useEffect(() => {
    setWeather(defaultWeather)
  }, [defaultWeather])

  useEffect(() => {
    if (!autoplayTick) return
    setWeather(WEATHER_ORDER[autoplayTick % WEATHER_ORDER.length] ?? 'sunny')
  }, [autoplayTick])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false
    paintPixelWeatherFrame(ctx, canvas.width, canvas.height, weatherRef.current, clockRef.current)
    if (prefersReducedMotion()) return
    const loop = createFrameLoop((dt) => {
      clockRef.current += Math.min(dt, 0.05)
      paintPixelWeatherFrame(ctx, canvas.width, canvas.height, weatherRef.current, clockRef.current)
    })
    loop.wake()
    return () => loop.sleep()
  }, [])

  const preset = WEATHER_PRESETS[weather]
  const displayTemp =
    tempOverride !== undefined && weather === defaultWeather ? tempOverride : preset.tempC
  const labelFor = (k: PixelWeatherKind) =>
    k === 'sunny' ? m.sunny : k === 'rain' ? m.rain : k === 'night' ? m.night : m.snow

  const frameBorder = isLight ? '#18181b' : '#f4f4f6'

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-3.5'
          : `mx-auto flex w-full max-w-[520px] select-none flex-col gap-3.5 border-2 p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-zinc-900 bg-[#f6f5f0] text-[#18181b] shadow-[6px_6px_0_rgba(24,24,27,0.18)]'
                : 'border-white/20 bg-[#12131c] text-[#f4f4f6] shadow-[6px_6px_0_rgba(0,0,0,0.55)]'
            }`
      }
    >
      {/* Crisp stepped-border pixel canvas viewport */}
      <div
        style={{
          boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.12), 0 0 0 2px ${frameBorder}`,
        }}
        className="relative overflow-hidden bg-[#0c0822]"
      >
        <canvas
          ref={canvasRef}
          width={DIORAMA_WIDTH}
          height={DIORAMA_HEIGHT}
          style={{ imageRendering: 'pixelated' }}
          className="block aspect-[16/9] w-full"
        />
        {/* Crisp 8-bit stepped HUD plaques (zero smooth glass blur) */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <div className="border-2 border-white/25 bg-[#0f101a]/88 px-2.5 py-1 text-white shadow-[3px_3px_0_rgba(0,0,0,0.55)]">
            <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] uppercase text-white/75">
              {city ?? m.cityDefault}
            </p>
            <p className="font-mono text-xl font-black leading-tight tabular-nums">
              {displayTemp}°C
            </p>
          </div>
          <span
            style={{ borderColor: preset.accent }}
            className="border-2 bg-[#0f101a]/88 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-white shadow-[3px_3px_0_rgba(0,0,0,0.55)]"
          >
            {labelFor(weather)}
          </span>
        </div>
      </div>

      {/* Stepped 8-bit weather selector buttons + telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-2">
          {WEATHER_ORDER.map((k) => {
            const active = weather === k
            const btnAccent = WEATHER_PRESETS[k].accent
            return (
              <button
                key={k}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setWeather(k)
                  playTactileClick(audioRef, 'on')
                }}
                style={
                  active
                    ? {
                        backgroundColor: btnAccent,
                        color: '#09090b',
                        boxShadow: `inset -2px -2px 0 rgba(0,0,0,0.28), inset 2px 2px 0 rgba(255,255,255,0.28), 0 0 0 2px ${frameBorder}`,
                      }
                    : {
                        boxShadow: `0 0 0 2px ${isLight ? 'rgba(24,24,27,0.22)' : 'rgba(255,255,255,0.18)'}`,
                      }
                }
                className={`cursor-pointer px-2.5 py-1 font-mono text-[11px] font-black uppercase transition-transform active:translate-y-0.5 ${
                  active
                    ? ''
                    : isLight
                      ? 'bg-white text-[#3f3f46] hover:text-[#18181b]'
                      : 'bg-[#1a1c28] text-[#b4b7c7] hover:text-white'
                }`}
              >
                {labelFor(k)}
              </button>
            )
          })}
        </div>
        <div
          className={`flex items-center gap-3 font-mono text-[11px] font-semibold tabular-nums ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}
        >
          <span>
            {m.humidity} {preset.humidity}%
          </span>
          <span>
            {m.wind} {preset.windKmh} km/h
          </span>
        </div>
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
