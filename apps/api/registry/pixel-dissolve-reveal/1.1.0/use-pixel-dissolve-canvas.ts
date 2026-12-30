import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { drawLoupeFrame, drawQuantizedRegion, getCoverCrop } from './dissolve-canvas-draw'
import {
  computeBrushBlockSize,
  computeDissolveBlockSize,
  type PixelPhotoSlide,
} from './dissolve-logic'

export function usePixelDissolveCanvas({
  list,
  pixelSize,
  durationMs,
  autoplayTick,
}: {
  list: readonly PixelPhotoSlide[]
  pixelSize: number
  durationMs: number
  autoplayTick?: number
}) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [canvasReady, setCanvasReady] = useState(false)
  const readyRef = useRef(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const animRef = useRef({ active: false, fromIdx: 0, toIdx: 0, elapsed: 0, durSec: 0.68 })
  const brushRef = useRef({ x: 0.5, y: 0.5, active: false })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const cfgRef = useRef({ pixelSize, activeIdx, list })
  cfgRef.current = { pixelSize, activeIdx, list }

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(rect.width * dpr))
    const h = Math.max(2, Math.round(rect.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const anim = animRef.current
    const progress = anim.active ? Math.min(1, anim.elapsed / Math.max(0.15, anim.durSec)) : 1
    const showIdx = anim.active && progress < 0.5 ? anim.fromIdx : anim.toIdx
    const slide = cfgRef.current.list[showIdx] ?? cfgRef.current.list[0]
    const img = slide ? imagesRef.current.get(slide.imageUrl) : undefined
    if (!img?.complete || img.naturalWidth === 0) return

    if (!offscreenRef.current) offscreenRef.current = document.createElement('canvas')
    const off = offscreenRef.current
    const crop = getCoverCrop(img, w, h)
    const block = anim.active ? computeDissolveBlockSize(progress, cfgRef.current.pixelSize) : 1

    if (block <= 1) {
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h)
    } else {
      drawQuantizedRegion(ctx, off, img, crop, rect.width, rect.height, w, h, block)
    }

    if (!anim.active && brushRef.current.active) {
      const bx = brushRef.current.x * w
      const by = brushRef.current.y * h
      const outer = Math.min(w, h) * 0.19
      const inner = outer * 0.52
      const outerBlock = computeBrushBlockSize(0.55, cfgRef.current.pixelSize)
      const innerBlock = computeBrushBlockSize(0.12, cfgRef.current.pixelSize)
      ctx.save()
      ctx.beginPath()
      ctx.rect(bx - outer, by - outer, outer * 2, outer * 2)
      ctx.clip()
      drawQuantizedRegion(ctx, off, img, crop, rect.width, rect.height, w, h, outerBlock)
      ctx.beginPath()
      ctx.rect(bx - inner, by - inner, inner * 2, inner * 2)
      ctx.clip()
      drawQuantizedRegion(ctx, off, img, crop, rect.width, rect.height, w, h, innerBlock)
      ctx.restore()
      drawLoupeFrame(ctx, bx - outer, by - outer, outer, dpr)
    }
    if (!readyRef.current) {
      readyRef.current = true
      setCanvasReady(true)
    }
  }, [])

  useEffect(() => {
    for (const slide of list) {
      if (imagesRef.current.has(slide.imageUrl)) continue
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => drawFrame()
      img.src = slide.imageUrl
      imagesRef.current.set(slide.imageUrl, img)
    }
    drawFrame()
  }, [drawFrame, list])

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      const anim = animRef.current
      if (!anim.active) {
        drawFrame()
        loop.sleep()
        return
      }
      anim.elapsed += Math.min(dt, 0.05)
      drawFrame()
      if (anim.elapsed >= anim.durSec) {
        anim.active = false
        drawFrame()
        loop.sleep()
      }
    })
    loopRef.current = loop
    const el = canvasRef.current
    const ro = el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(drawFrame) : null
    if (el && ro) ro.observe(el)
    return () => {
      loop.sleep()
      ro?.disconnect()
    }
  }, [drawFrame])

  const transitionTo = useCallback(
    (nextIdx: number) => {
      const safeNext = ((nextIdx % list.length) + list.length) % list.length
      const prevIdx = cfgRef.current.activeIdx
      setActiveIdx(safeNext)
      if (prefersReducedMotion()) {
        animRef.current = {
          active: false,
          fromIdx: prevIdx,
          toIdx: safeNext,
          elapsed: 1,
          durSec: 0.1,
        }
        drawFrame()
        return
      }
      animRef.current = {
        active: true,
        fromIdx: prevIdx,
        toIdx: safeNext,
        elapsed: 0,
        durSec: Math.max(0.25, durationMs / 1000),
      }
      loopRef.current?.wake()
    },
    [drawFrame, durationMs, list.length],
  )

  useEffect(() => {
    if (!autoplayTick) return
    transitionTo(autoplayTick % list.length)
  }, [autoplayTick, list.length, transitionTo])

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    brushRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
    }
    if (!animRef.current.active) drawFrame()
  }

  const handlePointerLeave = () => {
    brushRef.current.active = false
    drawFrame()
  }

  return { activeIdx, canvasRef, canvasReady, transitionTo, handlePointerMove, handlePointerLeave }
}
