'use client'

/**
 * Live Order Book — Institutional real-time Bid/Ask liquidity ladder with
 * proportional depth bars, spread & imbalance telemetry, and zero idle CPU burn.
 */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { prefersReducedMotion } from '../../../lib/gsap'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import {
  buildInitialBook,
  formatBookPrice,
  type MarketPair,
  stepOrderBook,
} from './order-book-engine'
import { bookGroupClass, bookPillClass, OrderBookSide, type SelectedQuote } from './order-book-rows'

const PAIRS: readonly MarketPair[] = ['LUVA', 'BTC', 'ETH']
const GROUPS = [1, 5, 10] as const

export function LiveOrderBook({
  tickMs = 550,
  levels = 6,
  externalPair,
}: {
  tickMs?: number
  levels?: number
  externalPair?: MarketPair | null
}) {
  const m = useMessages().craft.orderBook
  const light = useRuntimeTheme() === 'light'
  const [pair, setPair] = useState<MarketPair>('LUVA')
  const [group, setGroup] = useState<number>(1)
  const [paused, setPaused] = useState(false)
  const [selected, setSelected] = useState<SelectedQuote | null>(null)
  const [book, setBook] = useState(() => buildInitialBook('LUVA', levels, 1))
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (externalPair) setPair(externalPair)
  }, [externalPair])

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

  const midTone =
    book.dir === 'up'
      ? light
        ? 'text-emerald-700'
        : 'text-emerald-400'
      : light
        ? 'text-rose-700'
        : 'text-rose-400'

  return (
    <section
      ref={sectionRef}
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col gap-3.5 rounded-[22px] border px-3.5 py-4 transition-colors duration-200 sm:px-5 sm:py-5 ${
        light
          ? 'border-black/12 bg-white text-[#18181b] shadow-[0_18px_42px_rgba(0,0,0,0.08)]'
          : 'border-white/10 bg-[#0e1016] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PAIRS.map((p) => (
            <button
              key={p}
              type="button"
              data-book-pair={p}
              onClick={() => setPair(p)}
              className={bookPillClass(pair === p, light)}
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
              className={bookGroupClass(group === g, light)}
            >
              {g}x
            </button>
          ))}
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((v) => !v)}
            className={bookPillClass(false, light)}
          >
            {paused ? m.resume : m.pause}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 px-2.5 text-right font-mono text-[10px] tracking-[0.08em] text-[#707688]">
        <span className="text-left">{m.colPrice}</span>
        <span>{m.colSize}</span>
        <span>{m.colTotal}</span>
      </div>

      <OrderBookSide
        pair={pair}
        side="ask"
        rows={book.asks}
        selectedPrice={selected?.side === 'ask' ? selected.price : null}
        light={light}
        onSelect={setSelected}
      />

      <div
        className={`flex flex-col gap-1.5 rounded-xl border px-3 py-2 ${light ? 'border-black/10 bg-[#f4f4f6]' : 'border-white/8 bg-[#151822]'}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span data-book-mid="" className={`text-sm font-bold tabular-nums ${midTone}`}>
            {book.dir === 'up' ? '▲' : '▼'} {formatBookPrice(pair, book.midPrice)}
          </span>
          <span
            className={`text-[11px] tabular-nums ${light ? 'text-[#52525b]' : 'text-[#969cb0]'}`}
          >
            {m.spread}: {book.spreadBps.toFixed(1)} bps
          </span>
        </div>
        <div
          className="flex h-1.5 w-full overflow-hidden rounded-full bg-rose-500/35"
          aria-hidden="true"
        >
          <span
            className="h-full bg-emerald-500 transition-[width] duration-300"
            style={{ width: `${book.bidRatio}%` }}
          />
        </div>
      </div>

      <OrderBookSide
        pair={pair}
        side="bid"
        rows={book.bids}
        selectedPrice={selected?.side === 'bid' ? selected.price : null}
        light={light}
        onSelect={setSelected}
      />

      <p className="text-center font-mono text-[11px] text-[#7c8294]">
        {selected
          ? `${selected.side === 'bid' ? m.bidPicked : m.askPicked} ${formatBookPrice(pair, selected.price)} (${selected.size.toFixed(2)})`
          : m.hint}
      </p>
    </section>
  )
}
