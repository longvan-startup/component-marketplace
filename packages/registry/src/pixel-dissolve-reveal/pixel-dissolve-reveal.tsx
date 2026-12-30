'use client'

/**
 * Pixel Dissolve Reveal — Real-photography mosaic dissolver with quantized
 * square pixel transitions between plates and live pointer pixel-brush scrubbing.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { playTactileClick } from '../_shared/tactile-click'
import {
  computeDissolveBlockSize,
  DEFAULT_PIXEL_SLIDES,
  type PixelPhotoSlide,
} from './dissolve-logic'

export type { PixelPhotoSlide } from './dissolve-logic'

export interface PixelDissolveLabels {
  stageLabel: string
  heading: string
  nextPlate: string
  dissolveBtn: string
  hint: string
}

const DEFAULT_LABELS: PixelDissolveLabels = {
  stageLabel: 'Interactive pixel dissolve photography reveal stage',
  heading: 'PIXEL DISSOLVE · MOSAIC ENGINE',
  nextPlate: 'Next plate',
  dissolveBtn: 'Replay dissolve',
  hint: 'Click a plate or scrub across the photograph to pixelate regions live',
}

export function PixelDissolveReveal({
  slides = DEFAULT_PIXEL_SLIDES,
  pixelSize = 18,
  durationMs = 680,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  slides?: readonly PixelPhotoSlide[]
  pixelSize?: number
  durationMs?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelDissolveLabels>
}) {
  const m: PixelDissolveLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const list = slides.length > 0 ? slides : DEFAULT_PIXEL_SLIDES

  const [activeIdx, setActiveIdx] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const audioRef = useRef<AudioContext | null>(null)
  const animRef = useRef<{
    active: boolean
    fromIdx: number
    toIdx: number
    elapsed: number
    durSec: number
  }>({ active: false, fromIdx: 0, toIdx: 0, elapsed: 0, durSec: 0.68 })
  const brushRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const cfgRef = useRef({ pixelSize, activeIdx, list })
  cfgRef.current = { pixelSize, activeIdx, list }

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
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
    if (!img?.complete || img.naturalWidth === 0) {
      ctx.fillStyle = '#18181b'
      ctx.fillRect(0, 0, w, h)
      return
    }

    // Cover-crop source rect
    const imgAspect = img.naturalWidth / img.naturalHeight
    const canAspect = w / h
    let sx = 0
    let sy = 0
    let sw = img.naturalWidth
    let sh = img.naturalHeight
    if (imgAspect > canAspect) {
      sw = img.naturalHeight * canAspect
      sx = (img.naturalWidth - sw) * 0.5
    } else {
      sh = img.naturalWidth / canAspect
      sy = (img.naturalHeight - sh) * 0.5
    }

    const block = anim.active ? computeDissolveBlockSize(progress, cfgRef.current.pixelSize) : 1
    ctx.imageSmoothingEnabled = block <= 1
    if (block <= 1) {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
    } else {
      const tinyW = Math.max(4, Math.floor(w / (block * dpr)))
      const tinyH = Math.max(4, Math.floor(h / (block * dpr)))
      const off = document.createElement('canvas')
      off.width = tinyW
      off.height = tinyH
      const octx = off.getContext('2d')
      if (octx) {
        octx.imageSmoothingEnabled = true
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, tinyW, tinyH)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(off, 0, 0, tinyW, tinyH, 0, 0, w, h)
      }
    }

    // Live interactive pixel brush lens when hovering at rest
    if (!anim.active && brushRef.current.active) {
      const bx = brushRef.current.x * w
      const by = brushRef.current.y * h
      const radius = Math.min(w, h) * 0.22
      const lensBlock = Math.max(8, Math.round(cfgRef.current.pixelSize * 0.85))
      const tinyW = Math.max(4, Math.floor(w / (lensBlock * dpr)))
      const tinyH = Math.max(4, Math.floor(h / (lensBlock * dpr)))
      const off = document.createElement('canvas')
      off.width = tinyW
      off.height = tinyH
      const octx = off.getContext('2d')
      if (octx) {
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, tinyW, tinyH)
        ctx.save()
        ctx.beginPath()
        ctx.rect(bx - radius, by - radius, radius * 2, radius * 2)
        ctx.clip()
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(off, 0, 0, tinyW, tinyH, 0, 0, w, h)
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'
        ctx.lineWidth = Math.max(1.5, dpr * 1.5)
        ctx.strokeRect(bx - radius, by - radius, radius * 2, radius * 2)
        ctx.restore()
      }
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
      if (anim.active) {
        anim.elapsed += Math.min(dt, 0.05)
        drawFrame()
        if (anim.elapsed >= anim.durSec) {
          anim.active = false
          drawFrame()
          loop.sleep()
        }
      } else {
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

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    brushRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
    }
    if (!animRef.current.active) drawFrame()
  }

  const current = list[activeIdx] ?? list[0]

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-4'
          : `mx-auto flex w-full max-w-[660px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading}
          </p>
          <button
            type="button"
            onClick={() => {
              playTactileClick(audioRef, 'on')
              transitionTo(activeIdx)
            }}
            className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[10.5px] font-semibold transition-colors ${
              isLight
                ? 'border-black/12 bg-black/[0.04] text-[#18181b] hover:bg-black/[0.08]'
                : 'border-white/14 bg-white/[0.05] text-white hover:bg-white/[0.1]'
            }`}
          >
            {m.dissolveBtn}
          </button>
        </div>
      ) : null}

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/10 dark:border-white/10">
        <canvas
          ref={canvasRef}
          aria-label={current?.title ?? m.stageLabel}
          onPointerMove={onPointerMove}
          onPointerLeave={() => {
            brushRef.current.active = false
            drawFrame()
          }}
          onClick={() => {
            playTactileClick(audioRef, 'on')
            transitionTo(activeIdx + 1)
          }}
          className="block h-full w-full cursor-crosshair touch-none"
        />
        {current ? (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 rounded-xl bg-black/55 px-3.5 py-2.5 text-white backdrop-blur-xs">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold sm:text-sm">{current.title}</p>
              <p className="truncate text-[11px] text-white/75">{current.caption}</p>
            </div>
            <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-white/80">
              0{activeIdx + 1} / 0{list.length}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {list.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-pressed={idx === activeIdx}
              onClick={() => {
                playTactileClick(audioRef, 'on')
                transitionTo(idx)
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                idx === activeIdx
                  ? isLight
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-white bg-white text-zinc-950'
                  : isLight
                    ? 'border-black/12 bg-black/[0.03] text-[#52525b] hover:text-[#18181b]'
                    : 'border-white/14 bg-white/[0.04] text-[#a1a1aa] hover:text-white'
              }`}
            >
              {slide.title}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playTactileClick(audioRef, 'on')
            transitionTo(activeIdx + 1)
          }}
          className="cursor-pointer rounded-full bg-[#7c3aed] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#6d28d9]"
        >
          {m.nextPlate}
        </button>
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
