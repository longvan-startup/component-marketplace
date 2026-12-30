'use client'

/** Price header, OHLCV readout strip, and timeframe/mode controls for MarketCandleChart. */
import type { Candle, Timeframe } from './market-candle-data'

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '1Y']

export interface MarketHeaderCopy {
  liveOn: string
  liveOff: string
  modeCandles: string
  modeLine: string
  open: string
  high: string
  low: string
  close: string
  vol: string
  maLabel: string
}

export function MarketCandleHeader({
  copy,
  light = false,
  symbol = 'LUVA',
  exchange = 'NASDAQ · REAL-TIME',
  currentPrice,
  change,
  pct,
  active,
  timeframe,
  mode,
  live,
  onTimeframe,
  onMode,
  onToggleLive,
}: {
  copy: MarketHeaderCopy
  light?: boolean
  symbol?: string
  exchange?: string
  currentPrice: number
  change: number
  pct: number
  active: Candle | null
  timeframe: Timeframe
  mode: 'candles' | 'line'
  live: boolean
  onTimeframe: (tf: Timeframe) => void
  onMode: (mode: 'candles' | 'line') => void
  onToggleLive: () => void
}) {
  const bullish = change >= 0
  const chip = (on: boolean) =>
    `cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
      on
        ? light
          ? 'bg-white text-[#18181b] shadow-xs'
          : 'bg-[#22262e] text-[#f4f4f6]'
        : light
          ? 'text-[#6c707e] hover:text-[#18181b]'
          : 'text-[#848a96] hover:text-[#d4d7de]'
    }`

  return (
    <>
      <div
        className={`flex flex-wrap items-start justify-between gap-3 border-b pb-3 ${
          light ? 'border-black/8' : 'border-white/8'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className={`font-mono text-xs font-semibold tracking-wider ${
                light ? 'text-[#18181b]' : 'text-[#f4f4f6]'
              }`}
            >
              {symbol}
            </span>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                light
                  ? 'border-black/10 bg-black/[0.04] text-[#5c606e]'
                  : 'border-white/10 bg-white/[0.04] text-[#8f96a3]'
              }`}
            >
              {exchange}
            </span>
            <span
              className={`font-mono text-[10px] ${light ? 'text-amber-600' : 'text-amber-400/90'}`}
            >
              ● {copy.maLabel}
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight">
              ${currentPrice.toFixed(2)}
            </span>
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                bullish
                  ? light
                    ? 'text-[#16a34a]'
                    : 'text-[#22c55e]'
                  : light
                    ? 'text-[#dc2626]'
                    : 'text-[#ef4444]'
              }`}
            >
              {bullish ? '+' : ''}
              {change.toFixed(2)} ({bullish ? '+' : ''}
              {pct.toFixed(2)}%)
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className={`flex rounded-lg border p-0.5 ${
              light ? 'border-black/10 bg-[#f1f2f5]' : 'border-white/8 bg-[#15181e]'
            }`}
          >
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                data-market-tf={tf}
                onClick={() => onTimeframe(tf)}
                className={chip(timeframe === tf)}
              >
                {tf}
              </button>
            ))}
          </div>
          <div
            className={`flex rounded-lg border p-0.5 ${
              light ? 'border-black/10 bg-[#f1f2f5]' : 'border-white/8 bg-[#15181e]'
            }`}
          >
            <button
              type="button"
              onClick={() => onMode('candles')}
              className={chip(mode === 'candles')}
            >
              {copy.modeCandles}
            </button>
            <button type="button" onClick={() => onMode('line')} className={chip(mode === 'line')}>
              {copy.modeLine}
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleLive}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              light
                ? 'border-black/10 bg-[#f1f2f5] text-[#27272a] hover:bg-[#e7e8ed]'
                : 'border-white/10 bg-[#15181e] text-[#d4d7de] hover:bg-[#1e222b]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                live ? 'bg-[#22c55e]' : light ? 'bg-[#a1a1aa]' : 'bg-[#525866]'
              }`}
            />
            {live ? copy.liveOn : copy.liveOff}
          </button>
        </div>
      </div>

      {active ? (
        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums ${
            light ? 'text-[#6c707e]' : 'text-[#8f96a3]'
          }`}
        >
          <span className={light ? 'text-[#27272a]' : 'text-[#c9cdd6]'}>{active.label}</span>
          <span>
            {copy.open}{' '}
            <strong className={`font-medium ${light ? 'text-[#18181b]' : 'text-[#e4e6ec]'}`}>
              {active.open.toFixed(2)}
            </strong>
          </span>
          <span>
            {copy.high}{' '}
            <strong className={`font-medium ${light ? 'text-[#16a34a]' : 'text-[#22c55e]'}`}>
              {active.high.toFixed(2)}
            </strong>
          </span>
          <span>
            {copy.low}{' '}
            <strong className={`font-medium ${light ? 'text-[#dc2626]' : 'text-[#ef4444]'}`}>
              {active.low.toFixed(2)}
            </strong>
          </span>
          <span>
            {copy.close}{' '}
            <strong className={`font-medium ${light ? 'text-[#18181b]' : 'text-[#e4e6ec]'}`}>
              {active.close.toFixed(2)}
            </strong>
          </span>
          <span>
            {copy.vol}{' '}
            <strong className={`font-medium ${light ? 'text-[#27272a]' : 'text-[#c9cdd6]'}`}>
              {active.volume}K
            </strong>
          </span>
        </div>
      ) : null}
    </>
  )
}
