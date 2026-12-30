'use client'

import { type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from '../_shared/frame-loop'
import {
  type BookLevel,
  buildExternalBook,
  buildInitialBook,
  getPairDecimals,
  inferPriceDecimals,
  type MarketPair,
  type OrderBookState,
  stepOrderBook,
} from './order-book-engine'

export interface UseOrderBookOptions {
  pairs: readonly MarketPair[]
  tickMs: number
  levels: number
  externalPair?: MarketPair | null
  autoplayTick?: number
  bids?: readonly BookLevel[]
  asks?: readonly BookLevel[]
  midPrice?: number
  sectionRef: RefObject<HTMLElement | null>
}

export interface UseOrderBookResult {
  isExternalFeed: boolean
  pair: MarketPair
  setPair: (pair: MarketPair) => void
  group: number
  setGroup: (group: number) => void
  paused: boolean
  togglePause: () => void
  book: OrderBookState
  priceDecimals?: number
}

/** Manages live consumer feeds (zero simulator timers) or the internal demo simulator. */
export function useOrderBook({
  pairs,
  tickMs,
  levels,
  externalPair,
  autoplayTick,
  bids,
  asks,
  midPrice,
  sectionRef,
}: UseOrderBookOptions): UseOrderBookResult {
  const isExternalFeed = bids !== undefined && asks !== undefined
  const derivedPair =
    autoplayTick && autoplayTick > 0
      ? (pairs[(autoplayTick - 1) % pairs.length] ?? 'LUVA')
      : externalPair

  const [pair, setPair] = useState<MarketPair>('LUVA')
  const [group, setGroup] = useState<number>(1)
  const [paused, setPaused] = useState(false)
  const [simBook, setSimBook] = useState<OrderBookState>(() => buildInitialBook('LUVA', levels, 1))
  const prevMidRef = useRef<{ mid: number; dir: 'up' | 'down' } | null>(null)
  const activePair: MarketPair = isExternalFeed ? (externalPair ?? pair) : pair

  useEffect(() => {
    if (isExternalFeed || !derivedPair) return
    setPair(derivedPair)
  }, [isExternalFeed, derivedPair])

  useEffect(() => {
    if (isExternalFeed) return
    setSimBook(buildInitialBook(pair, levels, group))
  }, [isExternalFeed, pair, levels, group])

  useEffect(() => {
    if (isExternalFeed) return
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
            setSimBook((prev) => stepOrderBook(prev, group))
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
  }, [isExternalFeed, paused, tickMs, group, sectionRef])

  const externalBook = useMemo(() => {
    if (!isExternalFeed) return null
    return buildExternalBook(bids, asks, activePair, levels, midPrice)
  }, [isExternalFeed, bids, asks, activePair, levels, midPrice])

  const priceDecimals = useMemo(() => {
    if (!externalBook) return undefined
    const prices = [
      ...externalBook.asks.map((r) => r.price),
      ...externalBook.bids.map((r) => r.price),
      externalBook.midPrice,
    ]
    return inferPriceDecimals(prices, getPairDecimals(activePair))
  }, [externalBook, activePair])

  useEffect(() => {
    if (!externalBook) {
      prevMidRef.current = null
      return
    }
    const prev = prevMidRef.current
    if (prev === null || externalBook.midPrice !== prev.mid) {
      const dir: 'up' | 'down' =
        prev === null ? 'up' : externalBook.midPrice < prev.mid ? 'down' : 'up'
      prevMidRef.current = { mid: externalBook.midPrice, dir }
    }
  }, [externalBook])

  const book = useMemo(() => {
    if (!externalBook) return simBook
    const prev = prevMidRef.current
    const dir: 'up' | 'down' =
      prev === null
        ? 'up'
        : externalBook.midPrice < prev.mid
          ? 'down'
          : externalBook.midPrice > prev.mid
            ? 'up'
            : prev.dir
    return { ...externalBook, dir }
  }, [externalBook, simBook])

  return {
    isExternalFeed,
    pair: activePair,
    setPair,
    group,
    setGroup,
    paused,
    togglePause: () => setPaused((v) => !v),
    book,
    priceDecimals,
  }
}
