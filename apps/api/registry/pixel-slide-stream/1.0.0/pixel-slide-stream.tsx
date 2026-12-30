'use client'

/**
 * Pixel Slide Stream — Continuous right-to-left photography card marquee where
 * cards materialize from scattered square pixels on the right edge, glide crisp
 * through the center, and disintegrate into drifting pixels on the left edge.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import {
  computeColumnDissolve,
  computePixelParticle,
  DEFAULT_SLIDE_CARDS,
  type PixelSlideCard,
  stepTrackOffset,
} from './slide-stream-math'

export { DEFAULT_SLIDE_CARDS, type PixelSlideCard } from './slide-stream-math'

export interface PixelSlideStreamLabels {
  stageLabel: string
  heading: string
  pause: string
  play: string
  speedSlow: string
  speedNormal: string
  speedFast: string
  hint: string
}

const DEFAULT_LABELS: PixelSlideStreamLabels = {
  stageLabel: 'Right-to-left card marquee with edge pixel materialization and disintegration',
  heading: 'PIXEL SLIDE STREAM · EDGE DISSOLVE',
  pause: 'Pause',
  play: 'Play',
  speedSlow: '0.6x',
  speedNormal: '1.0x',
  speedFast: '1.5x',
  hint: 'Cards assemble from crisp pixels on the right and dissolve into pixel particles on the left',
}

interface CachedCardMedia {
  img: HTMLImageElement | null
  loaded: boolean
  cols: number
  rows: number
  pixelSize: number
  pixels: Uint8ClampedArray | null
}

function sampleCoverImage(
  img: HTMLImageElement,
  cols: number,
  rows: number,
  cardW: number,
  cardH: number,
): Uint8ClampedArray | null {
  if (typeof document === 'undefined' || cols <= 0 || rows <= 0) return null
  const off = document.createElement('canvas')
  off.width = cols
  off.height = rows
  const octx = off.getContext('2d')
  if (!octx) return null
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const cardRatio = cardW / Math.max(1, cardH)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight
  if (imgRatio > cardRatio) {
    sw = img.naturalHeight * cardRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / cardRatio
    sy = (img.naturalHeight - sh) / 2
  }
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows)
  try {
    return octx.getImageData(0, 0, cols, rows).data
  } catch {
    return null
  }
}

function drawCoverSlice(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cardW: number,
  cardH: number,
  localX: number,
  sliceW: number,
  destX: number,
  destY: number,
): void {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const cardRatio = cardW / Math.max(1, cardH)
  let cropX = 0
  let cropY = 0
  let cropW = img.naturalWidth
  let cropH = img.naturalHeight
  if (imgRatio > cardRatio) {
    cropW = img.naturalHeight * cardRatio
    cropX = (img.naturalWidth - cropW) / 2
  } else {
    cropH = img.naturalWidth / cardRatio
    cropY = (img.naturalHeight - cropH) / 2
  }
  const u0 = localX / cardW
  const uW = sliceW / cardW
  ctx.drawImage(
    img,
    cropX + u0 * cropW,
    cropY,
    Math.max(1, uW * cropW),
    cropH,
    destX,
    destY,
    sliceW,
    cardH,
  )
}

export function PixelSlideStream({
  cards = DEFAULT_SLIDE_CARDS,
  pixelSize = 8,
  speed = 66,
  edgeRatio = 0.28,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  cards?: readonly PixelSlideCard[]
  pixelSize?: number
  speed?: number
  edgeRatio?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelSlideStreamLabels>
}) {
  const m: PixelSlideStreamLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const safePixel = Math.max(5, Math.min(18, Math.round(pixelSize)))
  const safeEdge = Math.max(0.16, Math.min(0.4, edgeRatio))
  const [paused, setPaused] = useState(false)
  const [speedMult, setSpeedMult] = useState<0.6 | 1 | 1.5>(1)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const offsetRef = useRef(120)
  const hoverSlowRef = useRef(1)
  const cacheRef = useRef<Map<string, CachedCardMedia>>(new Map())

  const stateRef = useRef({
    cards,
    pixelSize: safePixel,
    speed,
    speedMult,
    edgeRatio: safeEdge,
    paused,
    isLight,
  })
  stateRef.current = {
    cards,
    pixelSize: safePixel,
    speed,
    speedMult,
    edgeRatio: safeEdge,
    paused,
    isLight,
  }

  // Load real card photography into persistent cache (StrictMode-safe)
  useEffect(() => {
    for (const card of cards) {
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
        if (img.naturalWidth > 0) entry.loaded = true
      }
      img.src = card.imageUrl
      if (img.complete && img.naturalWidth > 0) {
        entry.loaded = true
      }
    }
  }, [cards])

  // Autoplay tick nudges stream forward when reduced-motion or paused
  useEffect(() => {
    if (!autoplayTick) return
    offsetRef.current += 90
  }, [autoplayTick])

  useEffect(() => {
    const canvas = canvasRef.current
    const box = containerRef.current
    if (!canvas || !box) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 760
    let height = 276
    let dpr = 1

    const resize = () => {
      const rect = box.getBoundingClientRect()
      width = Math.max(300, Math.round(rect.width))
      height = width < 520 ? 228 : 276
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    const paintFrame = (dt: number) => {
      const cfg = stateRef.current
      const list = cfg.cards.length > 0 ? cfg.cards : DEFAULT_SLIDE_CARDS
      const cardW = Math.round(Math.min(212, Math.max(146, width * 0.27)))
      const cardH = Math.round(height - 34)
      const cardY = Math.round((height - cardH) / 2)
      const gap = Math.round(Math.max(18, cardW * 0.14))
      const pitch = cardW + gap
      const totalTrack = list.length * pitch
      const edgeZone = width * cfg.edgeRatio
      const cell = cfg.pixelSize

      if (!cfg.paused) {
        const effSpeed = cfg.speed * cfg.speedMult * hoverSlowRef.current
        offsetRef.current = stepTrackOffset(offsetRef.current, effSpeed, dt, totalTrack)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Subtle stage backdrop
      ctx.fillStyle = cfg.isLight ? '#f1f3f7' : '#0b0c12'
      ctx.fillRect(0, 0, width, height)

      // Render cards spanning the viewport plus edge particle margin
      const cols = Math.ceil(cardW / cell)
      const rows = Math.ceil(cardH / cell)
      const copies = Math.ceil((width + totalTrack) / totalTrack) + 1

      for (let copy = -1; copy <= copies; copy += 1) {
        for (let i = 0; i < list.length; i += 1) {
          const card = list[i]
          if (!card) continue
          const cardX = copy * totalTrack + i * pitch - offsetRef.current
          if (cardX > width + edgeZone * 0.6 || cardX + cardW < -edgeZone * 0.6) continue

          const media = cacheRef.current.get(card.imageUrl)
          if (media?.loaded && media.img) {
            if (media.cols !== cols || media.rows !== rows || media.pixelSize !== cell) {
              media.pixels = sampleCoverImage(media.img, cols, rows, cardW, cardH)
              media.cols = cols
              media.rows = rows
              media.pixelSize = cell
            }
          }

          // Split card into crisp intact center slice + pixel-dissolve edge columns
          let solidStartCol = -1
          let solidEndCol = -1

          for (let c = 0; c < cols; c += 1) {
            const worldX = cardX + c * cell + cell * 0.5
            const state = computeColumnDissolve(worldX, width, edgeZone)
            if (state.side === 'center') {
              if (solidStartCol === -1) solidStartCol = c
              solidEndCol = c
              continue
            }

            // Draw pixel blocks materializing (right) or disintegrating (left)
            const pxData = media?.pixels
            for (let r = 0; r < rows; r += 1) {
              const pose = computePixelParticle(c, r, state.factor, state.side, cell)
              if (!pose.visible) continue
              const drawX = Math.round(cardX + c * cell + pose.dx)
              const drawY = Math.round(cardY + r * cell + pose.dy)
              if (drawX < -cell * 2 || drawX > width + cell * 2) continue

              if (pxData) {
                const off = (r * cols + c) * 4
                const red = pxData[off] ?? 120
                const grn = pxData[off + 1] ?? 120
                const blu = pxData[off + 2] ?? 140
                ctx.fillStyle = `rgba(${red},${grn},${blu},${pose.alpha.toFixed(2)})`
              } else {
                ctx.fillStyle = r < rows / 2 ? card.fallbackFrom : card.fallbackTo
                ctx.globalAlpha = pose.alpha
              }
              ctx.fillRect(drawX, drawY, pose.size, pose.size)
              ctx.globalAlpha = 1
            }
          }

          // Draw razor-sharp intact center portion of the card
          if (solidStartCol !== -1 && solidEndCol >= solidStartCol) {
            const localX = solidStartCol * cell
            const sliceW = Math.min(cardW - localX, (solidEndCol - solidStartCol + 1) * cell)
            const destX = cardX + localX

            ctx.save()
            ctx.beginPath()
            ctx.rect(destX, cardY, sliceW, cardH)
            ctx.clip()

            if (media?.loaded && media.img) {
              drawCoverSlice(ctx, media.img, cardW, cardH, localX, sliceW, destX, cardY)
            } else {
              const grad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH)
              grad.addColorStop(0, card.fallbackFrom)
              grad.addColorStop(1, card.fallbackTo)
              ctx.fillStyle = grad
              ctx.fillRect(destX, cardY, sliceW, cardH)
            }

            // Crisp editorial bottom caption band on intact slice
            const barH = 44
            const shade = ctx.createLinearGradient(0, cardY + cardH - barH - 12, 0, cardY + cardH)
            shade.addColorStop(0, 'rgba(9,9,14,0)')
            shade.addColorStop(1, 'rgba(9,9,14,0.82)')
            ctx.fillStyle = shade
            ctx.fillRect(destX, cardY + cardH - barH - 12, sliceW, barH + 12)

            ctx.fillStyle = '#ffffff'
            ctx.font = '700 12.5px ui-sans-serif, system-ui, sans-serif'
            ctx.fillText(card.title, cardX + 12, cardY + cardH - 22)
            ctx.fillStyle = 'rgba(255,255,255,0.72)'
            ctx.font = '600 9.5px ui-monospace, monospace'
            ctx.fillText(card.subtitle, cardX + 12, cardY + cardH - 9)

            // Crisp 1px top/bottom frame border on intact slice
            ctx.strokeStyle = cfg.isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)'
            ctx.lineWidth = 1
            ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1)
            ctx.restore()
          }
        }
      }
    }

    resize()
    paintFrame(0)
    const ro = new ResizeObserver(() => {
      resize()
      paintFrame(0)
    })
    ro.observe(box)

    if (prefersReducedMotion()) {
      return () => ro.disconnect()
    }

    const loop = createFrameLoop((dt) => {
      paintFrame(Math.min(dt, 0.05))
    })
    loop.wake()
    return () => {
      loop.sleep()
      ro.disconnect()
    }
  }, [])

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col'
          : `mx-auto flex w-full max-w-[820px] select-none flex-col gap-3.5 border-2 p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-zinc-900 bg-[#f7f7f5] text-[#18181b] shadow-[6px_6px_0_rgba(24,24,27,0.14)]'
                : 'border-white/15 bg-[#11121a] text-[#f4f4f6] shadow-[6px_6px_0_rgba(0,0,0,0.5)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase ${
              isLight ? 'text-[#52525b]' : 'text-[#8b90a0]'
            }`}
          >
            {m.heading}
          </p>
          <div className="flex items-center gap-1.5">
            {([0.6, 1, 1.5] as const).map((mult) => (
              <button
                key={mult}
                type="button"
                aria-pressed={speedMult === mult}
                onClick={() => {
                  setSpeedMult(mult)
                  playTactileClick(audioRef, 'on')
                }}
                className={`cursor-pointer border px-2 py-0.5 font-mono text-[10.5px] font-bold transition-colors ${
                  speedMult === mult
                    ? isLight
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-white bg-white text-zinc-950'
                    : isLight
                      ? 'border-black/15 bg-white text-zinc-600 hover:text-zinc-950'
                      : 'border-white/15 bg-[#181a24] text-zinc-400 hover:text-white'
                }`}
              >
                {mult === 0.6 ? m.speedSlow : mult === 1 ? m.speedNormal : m.speedFast}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => {
                setPaused((v) => !v)
                playTactileClick(audioRef, 'on')
              }}
              className={`ml-1 cursor-pointer border px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                paused
                  ? 'border-amber-400 bg-amber-400 text-zinc-950'
                  : isLight
                    ? 'border-black/20 bg-white text-zinc-800 hover:border-zinc-900'
                    : 'border-white/20 bg-[#181a24] text-zinc-200 hover:border-white'
              }`}
            >
              {paused ? m.play : m.pause}
            </button>
          </div>
        </div>
      ) : null}

      <div
        ref={containerRef}
        onPointerEnter={() => {
          hoverSlowRef.current = 0.45
        }}
        onPointerLeave={() => {
          hoverSlowRef.current = 1
        }}
        className={`relative w-full overflow-hidden ${
          bare ? '' : isLight ? 'border-2 border-zinc-900/20' : 'border-2 border-white/15'
        }`}
      >
        <canvas ref={canvasRef} className="block w-full" />
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${
            isLight ? 'text-[#71717a]' : 'text-[#7f8494]'
          }`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
