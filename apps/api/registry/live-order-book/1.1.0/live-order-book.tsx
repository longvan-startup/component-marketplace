'use client'

/**
 * Live Order Book — Institutional real-time Bid/Ask liquidity ladder with
 * proportional depth bars, spread & imbalance telemetry, and zero idle CPU burn.
 */
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@/lib/luva/frame-loop'
import {
  buildInitialBook,
  formatBookPrice,
  type MarketPair,
  stepOrderBook,
} from './order-book-engine'
import { DEFAULT_ORDER_BOOK_LABELS, type LiveOrderBookLabels } from './order-book-labels'
import { OrderBookSide, type SelectedQuote } from './order-book-rows'

const PAIRS: readonly MarketPair[] = ['LUVA', 'BTC', 'ETH']
const GROUPS = [1, 5, 10] as const

export function LiveOrderBook({
  tickMs = 550,
  levels = 6,
  externalPair,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  tickMs?: number
  levels?: number
  externalPair?: MarketPair | null
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<LiveOrderBookLabels>
}) {
  const m: LiveOrderBookLabels = { ...DEFAULT_ORDER_BOOK_LABELS, ...labels }
  const isLight = theme === 'light'
  const derivedPair =
    autoplayTick && autoplayTick > 0
      ? (PAIRS[(autoplayTick - 1) % PAIRS.length] ?? 'LUVA')
      : externalPair

  const [pair, setPair] = useState<MarketPair>('LUVA')
  const [group, setGroup] = useState<number>(1)
  const [paused, setPaused] = useState(false)
  const [selected, setSelected] = useState<SelectedQuote | null>(null)
  const [book, setBook] = useState(() => buildInitialBook('LUVA', levels, 1))
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (derivedPair) setPair(derivedPair)
  }, [derivedPair])

  useEffect(() => {
    setBook(buildInitialBook(pair, levels, group))
    setSelected(null)
  }, [pair, levels, group])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || paused || prefersReducedMotion()) return
    let visible = true
    let timer: ReturnType<typeof setInterval> | null = null

    const stop = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
    const sync = () => {
      stop()
      if (visible && !document.hidden) {
        timer = setInterval(
          () => {
            setBook((prev) => stepOrderBook(prev, group))
          },
          Math.max(220, tickMs),
        )
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [paused, tickMs, group])

  const pill = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors ${
      active
        ? isLight
          ? 'border-[#18181b] bg-[#18181b] text-white'
          : 'border-white bg-white text-[#0e1016]'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#525663] hover:bg-black/[0.08] hover:text-[#18181b]'
          : 'border-white/14 bg-white/[0.04] text-[#aeb4c4] hover:bg-white/[0.1] hover:text-white'
    }`

  return (
    <section
      ref={sectionRef}
      aria-label={m.stageLabel}
      className={
        bare
          ? `flex w-full select-none flex-col gap-3 rounded-2xl border px-3.5 py-4 transition-colors duration-200 sm:px-4 ${
              isLight
                ? 'border-zinc-200 bg-[#ffffff] text-[#18181b]'
                : 'border-zinc-800 bg-[#0e1016] text-[#f4f4f6]'
            }`
          : `flex w-full select-none flex-col gap-3.5 rounded-[22px] border px-3.5 py-4 transition-colors duration-200 sm:px-5 sm:py-5 ${
              isLight
                ? 'border-black/10 bg-[#ffffff] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.09)]'
                : 'border-white/10 bg-[#0e1016] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PAIRS.map((p) => (
            <button
              key={p}
              type="button"
              data-book-pair={p}
              onClick={() => setPair(p)}
              className={pill(pair === p)}
            >
              {p}/USD
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                group === g
                  ? isLight
                    ? 'border-emerald-600/50 bg-emerald-500/12 text-emerald-700'
                    : 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                  : isLight
                    ? 'border-black/12 bg-black/[0.03] text-[#666b79] hover:text-[#18181b]'
                    : 'border-white/12 bg-white/[0.03] text-[#8d93a6] hover:text-white'
              }`}
            >
              {g}x
            </button>
          ))}
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className={pill(false)}
          >
            {paused ? m.resume : m.pause}
          </button>
        </div>
      </div>

      {/* Column header */}
      <div
        className={`grid grid-cols-3 px-2.5 text-right font-mono text-[10px] tracking-[0.08em] ${
          isLight ? 'text-[#717684]' : 'text-[#707688]'
        }`}
      >
        <span className="text-left">{m.colPrice}</span>
        <span>{m.colSize}</span>
        <span>{m.colTotal}</span>
      </div>

      <OrderBookSide
        pair={pair}
        side="ask"
        theme={theme}
        rows={book.asks}
        selectedPrice={selected?.side === 'ask' ? selected.price : null}
        onSelect={setSelected}
      />

      {/* Mid-price & spread bar */}
      <div
        className={`flex flex-col gap-1.5 rounded-xl border px-3 py-2 ${
          isLight ? 'border-black/8 bg-[#f4f4f6]' : 'border-white/8 bg-[#151822]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span
            data-book-mid=""
            className={`text-sm font-bold tabular-nums ${
              book.dir === 'up'
                ? isLight
                  ? 'text-emerald-600'
                  : 'text-emerald-400'
                : isLight
                  ? 'text-rose-600'
                  : 'text-rose-400'
            }`}
          >
            {book.dir === 'up' ? '▲' : '▼'} {formatBookPrice(pair, book.midPrice)}
          </span>
          <span
            className={`text-[11px] tabular-nums ${isLight ? 'text-[#5c6170]' : 'text-[#969cb0]'}`}
          >
            {m.spread}: {book.spreadBps.toFixed(1)} bps
          </span>
        </div>
        <div
          className={`flex h-1.5 w-full overflow-hidden rounded-full ${
            isLight ? 'bg-rose-500/25' : 'bg-rose-500/35'
          }`}
          aria-hidden="true"
        >
          <span
            className={`h-full transition-[width] duration-300 ${
              isLight ? 'bg-emerald-500' : 'bg-emerald-400'
            }`}
            style={{ width: `${book.bidRatio}%` }}
          />
        </div>
      </div>

      <OrderBookSide
        pair={pair}
        side="bid"
        theme={theme}
        rows={book.bids}
        selectedPrice={selected?.side === 'bid' ? selected.price : null}
        onSelect={setSelected}
      />

      {!bare ? (
        <p
          className={`text-center font-mono text-[11px] ${
            isLight ? 'text-[#6c707e]' : 'text-[#7c8294]'
          }`}
        >
          {selected
            ? `${selected.side === 'bid' ? m.bidPicked : m.askPicked} ${formatBookPrice(pair, selected.price)} (${selected.size.toFixed(2)})`
            : m.hint}
        </p>
      ) : null}
    </section>
  )
}
