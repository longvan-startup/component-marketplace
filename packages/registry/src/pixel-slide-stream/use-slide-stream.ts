/**
 * Animation loop, image cache, and ResizeObserver controller for PixelSlideStream.
 */
import { useEffect, useRef } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import {
  isDefaultCardDeck,
  type PixelSlideStreamLabels,
  resolveSlideCardText,
} from './slide-stream-labels'
import { DEFAULT_SLIDE_CARDS, type PixelSlideCard, stepTrackOffset } from './slide-stream-math'
import { type CachedCardMedia, computeStreamLayout } from './slide-stream-palette'
import { renderSlideStreamFrame } from './slide-stream-renderer'

export interface UseSlideStreamOptions {
  cards: readonly PixelSlideCard[]
  pixelSize: number
  speed: number
  speedMult: 0.6 | 1 | 1.5
  edgeRatio: number
  paused: boolean
  isLight: boolean
  autoplayTick?: number
  labels: PixelSlideStreamLabels
}

export function useSlideStream(opts: UseSlideStreamOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef<number | null>(null)
  const hoverSlowRef = useRef(1)
  const cacheRef = useRef<Map<string, CachedCardMedia>>(new Map())
  const repaintRef = useRef<(() => void) | null>(null)

  const stateRef = useRef({ ...opts, isDefaultDeck: isDefaultCardDeck(opts.cards) })
  stateRef.current = { ...opts, isDefaultDeck: isDefaultCardDeck(opts.cards) }

  useEffect(() => {
    for (const card of opts.cards) {
      const existing = cacheRef.current.get(card.imageUrl)
      if (existing?.loaded) continue
      const entry: CachedCardMedia = existing ?? {
        img: null,
        loaded: false,
        cols: 0,
        rows: 0,
        pixelSize: 0,
        pixels: null,
      }
      cacheRef.current.set(card.imageUrl, entry)
      if (entry.img) {
        if (entry.img.complete && entry.img.naturalWidth > 0) entry.loaded = true
        continue
      }
      const img = new Image()
      img.decoding = 'async'
      entry.img = img
      img.onload = () => {
        if (img.naturalWidth > 0) {
          entry.loaded = true
          repaintRef.current?.()
        }
      }
      img.src = card.imageUrl
      if (img.complete && img.naturalWidth > 0) entry.loaded = true
    }
  }, [opts.cards])

  useEffect(() => {
    if (!opts.autoplayTick) return
    offsetRef.current = (offsetRef.current ?? 0) + 90
    repaintRef.current?.()
  }, [opts.autoplayTick])

  useEffect(() => {
    repaintRef.current?.()
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const box = containerRef.current
    if (!canvas || !box) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 820
    let height = 296
    let dpr = 1

    const resize = () => {
      const rect = box.getBoundingClientRect()
      width = Math.max(300, Math.round(rect.width))
      height = width < 520 ? 242 : 296
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    const paintFrame = (dt: number) => {
      const cfg = stateRef.current
      const list = cfg.cards.length > 0 ? cfg.cards : DEFAULT_SLIDE_CARDS
      const layout = computeStreamLayout(width, height, list.length, cfg.edgeRatio)
      if (offsetRef.current === null) {
        const focusIdx = Math.min(2, Math.max(0, list.length - 1))
        offsetRef.current = Math.max(0, focusIdx * layout.pitch - (width - layout.cardW) / 2)
      }
      if (!cfg.paused && dt > 0) {
        const effSpeed = cfg.speed * cfg.speedMult * hoverSlowRef.current
        offsetRef.current = stepTrackOffset(offsetRef.current, effSpeed, dt, layout.totalTrack)
      }
      const fontFamily = getComputedStyle(box).fontFamily || 'ui-sans-serif, system-ui, sans-serif'
      renderSlideStreamFrame({
        ctx,
        width,
        height,
        dpr,
        offset: offsetRef.current,
        cell: cfg.pixelSize,
        edgeRatio: cfg.edgeRatio,
        isLight: cfg.isLight,
        fontFamily,
        cards: list,
        resolveText: (card) => resolveSlideCardText(card, cfg.isDefaultDeck, cfg.labels),
        cache: cacheRef.current,
      })
    }

    repaintRef.current = () => paintFrame(0)
    resize()
    paintFrame(0)
    const ro = new ResizeObserver(() => {
      resize()
      paintFrame(0)
    })
    ro.observe(box)

    if (prefersReducedMotion()) {
      return () => {
        repaintRef.current = null
        ro.disconnect()
      }
    }

    const loop = createFrameLoop((dt) => paintFrame(Math.min(dt, 0.05)))
    loop.wake()
    return () => {
      repaintRef.current = null
      loop.sleep()
      ro.disconnect()
    }
  }, [])

  return {
    canvasRef,
    containerRef,
    onPointerEnter: () => {
      hoverSlowRef.current = 0.42
    },
    onPointerLeave: () => {
      hoverSlowRef.current = 1
    },
  }
}
