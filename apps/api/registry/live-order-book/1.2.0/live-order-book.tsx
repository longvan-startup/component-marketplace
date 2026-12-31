'use client'

/**
 * Live Order Book — Institutional bid/ask liquidity ladder with cumulative
 * depth bars, centered spread divider, tick-step switcher, and tab-idle sleep.
 */
import './live-order-book.css'
import { useEffect, useRef, useState } from 'react'
import type { BookLevel, MarketPair } from './order-book-engine'
import { OrderBookFooter } from './order-book-footer'
import { OrderBookHeader } from './order-book-header'
import { DEFAULT_ORDER_BOOK_LABELS, type LiveOrderBookLabels } from './order-book-labels'
import { OrderBookSide, type SelectedQuote } from './order-book-rows'
import { OrderBookSpread } from './order-book-spread'
import { useOrderBook } from './use-order-book'

const PAIRS: readonly MarketPair[] = ['LUVA', 'BTC', 'ETH']
const GROUPS = [1, 5, 10] as const

export interface LiveOrderBookProps {
  tickMs?: number
  levels?: number
  externalPair?: MarketPair | null
  autoplayTick?: number
  bids?: readonly BookLevel[]
  asks?: readonly BookLevel[]
  midPrice?: number
  symbol?: string
  spreadLabel?: string
  hideHeaderControls?: boolean
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<LiveOrderBookLabels>
  onSelectPrice?: (price: number) => void
}

export function LiveOrderBook({
  tickMs = 550,
  levels = 6,
  externalPair,
  autoplayTick,
  bids,
  asks,
  midPrice,
  symbol,
  spreadLabel,
  hideHeaderControls = false,
  theme = 'dark',
  bare = false,
  labels,
  onSelectPrice,
}: LiveOrderBookProps) {
  const m: LiveOrderBookLabels = { ...DEFAULT_ORDER_BOOK_LABELS, ...labels }
  const sectionRef = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState<SelectedQuote | null>(null)

  const {
    isExternalFeed,
    pair,
    setPair,
    group,
    setGroup,
    paused,
    togglePause,
    book,
    priceDecimals,
  } = useOrderBook({
    pairs: PAIRS,
    tickMs,
    levels,
    externalPair,
    autoplayTick,
    bids,
    asks,
    midPrice,
    sectionRef,
  })

  const simResetRef = useRef({ isExternalFeed, pair, levels, group })
  useEffect(() => {
    const prev = simResetRef.current
    simResetRef.current = { isExternalFeed, pair, levels, group }
    if (prev.isExternalFeed !== isExternalFeed) {
      setSelected(null)
      return
    }
    if (!isExternalFeed && (prev.pair !== pair || prev.levels !== levels || prev.group !== group)) {
      setSelected(null)
    }
  }, [isExternalFeed, pair, levels, group])

  const handleSelect = (quote: SelectedQuote) => {
    setSelected(quote)
    onSelectPrice?.(quote.price)
  }

  const trimmedSymbol = symbol?.trim() || undefined
  const showHeaderControls = !hideHeaderControls && !isExternalFeed
  const bidDepthTotal = book.bids[book.bids.length - 1]?.total ?? 0
  const askDepthTotal = book.asks[0]?.total ?? 0

  return (
    <section
      ref={sectionRef}
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      aria-label={m.stageLabel}
      className="lob-root"
    >
      <OrderBookHeader
        pairs={PAIRS}
        pair={pair}
        groups={GROUPS}
        group={group}
        paused={paused}
        pauseLabel={m.pause}
        resumeLabel={m.resume}
        tickStepLabel={m.tickStep}
        symbol={trimmedSymbol}
        showControls={showHeaderControls}
        onSelectPair={setPair}
        onSelectGroup={setGroup}
        onTogglePause={togglePause}
      />

      <div className="lob-cols">
        <span className="lob-col-price">{m.colPrice}</span>
        <span>{m.colSize}</span>
        <span>{m.colTotal}</span>
      </div>

      <OrderBookSide
        pair={pair}
        side="ask"
        theme={theme}
        rows={book.asks}
        selectedPrice={selected?.side === 'ask' ? selected.price : null}
        sideLabel={m.askPicked}
        priceDecimals={priceDecimals}
        onSelect={handleSelect}
      />

      <OrderBookSpread
        pair={pair}
        midPrice={book.midPrice}
        spread={book.spread}
        spreadBps={book.spreadBps}
        bidRatio={book.bidRatio}
        dir={book.dir}
        spreadLabel={spreadLabel ?? m.spread}
        priceDecimals={priceDecimals}
      />

      <OrderBookSide
        pair={pair}
        side="bid"
        theme={theme}
        rows={book.bids}
        selectedPrice={selected?.side === 'bid' ? selected.price : null}
        sideLabel={m.bidPicked}
        priceDecimals={priceDecimals}
        onSelect={handleSelect}
      />

      <OrderBookFooter
        pair={pair}
        selected={selected}
        bidDepthTotal={bidDepthTotal}
        askDepthTotal={askDepthTotal}
        bidPickedLabel={m.bidPicked}
        askPickedLabel={m.askPicked}
        bidDepthLabel={m.bidDepth}
        askDepthLabel={m.askDepth}
        clearLabel={m.clear}
        priceDecimals={priceDecimals}
        onClear={() => setSelected(null)}
      />
    </section>
  )
}
