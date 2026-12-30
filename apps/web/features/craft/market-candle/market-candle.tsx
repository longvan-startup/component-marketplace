'use client'

import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Market Candle Chart — Fey / Bloomberg-grade matte obsidian OHLCV candlestick
 * chart with MA7 overlay, magnetic crosshair scrubbing, timeframe switcher,
 * and auto-pausing live market ticks (0% idle CPU when hidden or off-screen).
 */
import { type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { applyLiveTick, buildCandleSeries, type Candle, type Timeframe } from './market-candle-data'
import { drawMarketCanvas } from './market-candle-draw'
import { MarketCandleHeader } from './market-candle-header'

export function MarketCandleChart({
  volatility = 50,
  candles: candleCount = 42,
  symbol = 'LUVA',
  exchange = 'NASDAQ · REAL-TIME',
  defaultTimeframe = '1D',
  theme,
  bare = false,
}: {
  volatility?: number
  candles?: number
  symbol?: string
  exchange?: string
  defaultTimeframe?: Timeframe
  theme?: 'dark' | 'light'
  bare?: boolean
}) {
  const m = useMessages().craft.market
  const runtimeTheme = useRuntimeTheme()
  const light = (theme ?? runtimeTheme) === 'light'
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe)
  const [mode, setMode] = useState<'candles' | 'line'>('candles')
  const [live, setLive] = useState(true)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const [series, setSeries] = useState<Candle[]>(() =>
    buildCandleSeries(defaultTimeframe, candleCount, volatility),
  )

  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inViewRef = useRef(true)
  const tickStepRef = useRef(1)

  useEffect(() => {
    setSeries(buildCandleSeries(timeframe, candleCount, volatility))
    setHoverIdx(null)
  }, [timeframe, candleCount, volatility])

  const redraw = useCallback(() => {
    if (!canvasRef.current) return
    drawMarketCanvas(canvasRef.current, series, mode, hoverIdx, light)
  }, [series, mode, hoverIdx, light])

  useEffect(() => {
    redraw()
    const el = canvasRef.current
    const ro = el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(redraw) : null
    if (el && ro) ro.observe(el)
    return () => ro?.disconnect()
  }, [redraw])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!live || prefersReducedMotion()) return
    const id = window.setInterval(() => {
      if (document.hidden || !inViewRef.current) return
      tickStepRef.current += 1
      const s = tickStepRef.current
      const wave = Math.sin(s * 1.9) * 0.72 + Math.cos(s * 0.73) * 0.45
      const impulse = wave * Math.max(0.45, volatility / 52)
      setSeries((prev) => applyLiveTick(prev, impulse))
    }, 1150)
    return () => window.clearInterval(id)
  }, [live, volatility])

  const active = useMemo(() => {
    if (series.length === 0) return null
    const idx =
      hoverIdx !== null ? Math.max(0, Math.min(series.length - 1, hoverIdx)) : series.length - 1
    return series[idx] ?? null
  }, [series, hoverIdx])

  const firstOpen = series[0]?.open ?? active?.open ?? 1
  const currentPrice = active?.close ?? firstOpen
  const change = currentPrice - firstOpen
  const pct = (change / Math.max(0.01, firstOpen)) * 100

  const scrub = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const plotL = 12
    const plotW = Math.max(80, rect.width - 66)
    const ratio = (event.clientX - rect.left - plotL) / plotW
    const idx = Math.floor(ratio * series.length)
    setHoverIdx(Math.max(0, Math.min(series.length - 1, idx)))
  }

  return (
    <section
      ref={sectionRef}
      aria-label={m.chartLabel}
      className={
        bare
          ? `flex w-full select-none flex-col gap-3 rounded-2xl border p-3.5 transition-colors duration-200 sm:p-5 ${
              light
                ? 'border-zinc-200 bg-[#ffffff] text-[#18181b]'
                : 'border-zinc-800 bg-[#0e1013] text-[#f4f4f6]'
            }`
          : `flex w-full select-none flex-col gap-3 rounded-[20px] border p-3 transition-colors duration-200 sm:p-5 ${
              light
                ? 'border-black/10 bg-[#ffffff] text-[#18181b] shadow-[0_18px_42px_rgba(24,24,27,0.09)]'
                : 'border-white/10 bg-[#0e1013] text-[#f4f4f6] shadow-[0_18px_42px_rgba(0,0,0,0.45)]'
            }`
      }
    >
      <MarketCandleHeader
        copy={m}
        light={light}
        symbol={symbol}
        exchange={exchange}
        currentPrice={currentPrice}
        change={change}
        pct={pct}
        active={active}
        timeframe={timeframe}
        mode={mode}
        live={live}
        onTimeframe={setTimeframe}
        onMode={setMode}
        onToggleLive={() => setLive((v) => !v)}
      />

      <div
        className={`relative h-[236px] w-full overflow-hidden rounded-xl border ${
          light ? 'border-black/8 bg-[#fafaf8]' : 'border-white/8 bg-[#0b0d10]'
        }`}
      >
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label={m.chartLabel}
          onPointerDown={scrub}
          onPointerMove={scrub}
          onPointerLeave={() => setHoverIdx(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setHoverIdx((i) => Math.max(0, (i ?? series.length - 1) - 1))
            if (e.key === 'ArrowRight')
              setHoverIdx((i) => Math.min(series.length - 1, (i ?? 0) + 1))
            if (e.key === 'Escape') setHoverIdx(null)
          }}
          className={`block h-full w-full cursor-crosshair touch-none focus-visible:outline-none focus-visible:ring-1 ${
            light ? 'focus-visible:ring-black/30' : 'focus-visible:ring-white/30'
          }`}
        />
      </div>

      {!bare ? (
        <p className={`font-mono text-[11px] ${light ? 'text-[#71717a]' : 'text-[#6d7380]'}`}>
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
