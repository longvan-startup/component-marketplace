'use client'

/**
 * Pixel Matrix Board — Authentic 5x7 LED dot-pixel ticker display with smooth
 * pixel-column scrolling, 4 retro hardware palettes, and live custom text input.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { playTactileClick } from '../_shared/tactile-click'
import { type MatrixPaletteId, normalizeMatrixText, rasterizeMatrixText } from './matrix-font'

export type { MatrixPaletteId } from './matrix-font'

export interface PixelMatrixBoardLabels {
  stageLabel: string
  heading: string
  inputPlaceholder: string
  applyBtn: string
  scrollOn: string
  scrollOff: string
  hint: string
}

const DEFAULT_LABELS: PixelMatrixBoardLabels = {
  stageLabel: 'Retro 5x7 LED pixel matrix ticker board',
  heading: 'PIXEL MATRIX · 5x7 LED',
  inputPlaceholder: 'Type board message…',
  applyBtn: 'Display',
  scrollOn: 'Scroll: On',
  scrollOff: 'Scroll: Off',
  hint: 'Switch LED palettes or type your own message to light up the 5x7 matrix',
}

const PALETTES: Record<
  MatrixPaletteId,
  { lit: string; glow: string; dim: string; screen: string }
> = {
  gameboy: { lit: '#84cc16', glow: 'rgba(132,204,22,0.45)', dim: '#182412', screen: '#0b1208' },
  amber: { lit: '#f59e0b', glow: 'rgba(245,158,11,0.45)', dim: '#271c0b', screen: '#120d05' },
  cyan: { lit: '#38bdf8', glow: 'rgba(56,189,248,0.45)', dim: '#0f2330', screen: '#061018' },
  arcade: { lit: '#f43f5e', glow: 'rgba(244,63,94,0.45)', dim: '#291119', screen: '#13070b' },
}

const PRESETS = ['LIVE 60FPS', 'SYSTEM OK!', 'LEVEL UP +1', 'PIXEL LAB'] as const

export function PixelMatrixBoard({
  initialText = 'PIXEL MATRIX',
  defaultPalette = 'gameboy',
  scrollSpeed = 12,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  initialText?: string
  defaultPalette?: MatrixPaletteId
  scrollSpeed?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelMatrixBoardLabels>
}) {
  const m: PixelMatrixBoardLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const [text, setText] = useState(() => normalizeMatrixText(initialText))
  const [draft, setDraft] = useState('')
  const [palette, setPalette] = useState<MatrixPaletteId>(defaultPalette)
  const [scrolling, setScrolling] = useState(true)
  const [offsetCols, setOffsetCols] = useState(0)
  const audioRef = useRef<AudioContext | null>(null)
  const accRef = useRef(0)

  const bitmap = useMemo(() => rasterizeMatrixText(text), [text])
  const contentCols = bitmap[0]?.length ?? 1
  const boardCols = 44
  const boardRows = 9

  useEffect(() => {
    setText(normalizeMatrixText(initialText))
    setOffsetCols(0)
  }, [initialText])

  useEffect(() => {
    if (!autoplayTick) return
    const next = PRESETS[autoplayTick % PRESETS.length] ?? 'PIXEL MATRIX'
    setText(next)
    setOffsetCols(0)
  }, [autoplayTick])

  useEffect(() => {
    if (!scrolling || prefersReducedMotion()) {
      setOffsetCols(0)
      return
    }
    const totalCycle = contentCols + boardCols
    const loop = createFrameLoop((dt) => {
      accRef.current += Math.min(dt, 0.05) * Math.max(4, scrollSpeed)
      if (accRef.current >= 1) {
        const step = Math.floor(accRef.current)
        accRef.current -= step
        setOffsetCols((prev) => (prev + step) % totalCycle)
      }
    })
    loop.wake()
    return () => loop.sleep()
  }, [contentCols, scrollSpeed, scrolling])

  const pal = PALETTES[palette] ?? PALETTES.gameboy

  const isLit = (r: number, c: number): boolean => {
    const gr = r - 1
    if (gr < 0 || gr >= 7) return false
    const row = bitmap[gr]
    if (!row) return false
    if (!scrolling || prefersReducedMotion()) {
      const start = Math.floor((boardCols - contentCols) * 0.5)
      const gc = c - start
      return gc >= 0 && gc < contentCols ? Boolean(row[gc]) : false
    }
    const gc = c + offsetCols - boardCols
    const wrapped =
      ((gc % (contentCols + boardCols)) + (contentCols + boardCols)) % (contentCols + boardCols)
    return wrapped < contentCols ? Boolean(row[wrapped]) : false
  }

  const applyCustom = () => {
    if (!draft.trim()) return
    setText(normalizeMatrixText(draft))
    setDraft('')
    setOffsetCols(0)
    playTactileClick(audioRef, 'on')
  }

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-3.5'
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
          <div className="flex items-center gap-1.5">
            {(['gameboy', 'amber', 'cyan', 'arcade'] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-label={id}
                aria-pressed={palette === id}
                onClick={() => {
                  setPalette(id)
                  playTactileClick(audioRef, 'on')
                }}
                style={{ backgroundColor: PALETTES[id].lit }}
                className={`size-4 cursor-pointer rounded-sm transition-transform ${
                  palette === id
                    ? 'scale-115 ring-2 ring-current ring-offset-2 ring-offset-transparent'
                    : 'opacity-65 hover:opacity-100'
                }`}
              />
            ))}
            <button
              type="button"
              aria-pressed={scrolling}
              onClick={() => setScrolling((s) => !s)}
              className={`ml-1 cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium ${
                isLight
                  ? 'border-black/12 bg-black/[0.04] text-[#52525b]'
                  : 'border-white/14 bg-white/[0.05] text-[#a1a1aa]'
              }`}
            >
              {scrolling ? m.scrollOn : m.scrollOff}
            </button>
          </div>
        </div>
      ) : null}

      {/* Hardware LED Matrix bezel */}
      <div
        style={{ backgroundColor: pal.screen }}
        className="w-full overflow-hidden rounded-2xl border-2 border-zinc-800 p-3 shadow-[inset_0_4px_18px_rgba(0,0,0,0.85)] sm:p-4"
      >
        <div
          style={{ gridTemplateColumns: `repeat(${boardCols}, minmax(0, 1fr))` }}
          className="grid gap-[2px] sm:gap-[3px]"
          role="img"
          aria-label={text}
        >
          {Array.from({ length: boardRows * boardCols }, (_, idx) => {
            const r = Math.floor(idx / boardCols)
            const c = idx % boardCols
            const lit = isLit(r, c)
            return (
              <span
                key={`${r}-${c}`}
                style={{
                  backgroundColor: lit ? pal.lit : pal.dim,
                  boxShadow: lit ? `0 0 6px ${pal.glow}` : 'none',
                }}
                className="aspect-square w-full rounded-[1px]"
              />
            )
          })}
        </div>
      </div>

      {!bare ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={draft}
              maxLength={28}
              placeholder={m.inputPlaceholder}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyCustom()
              }}
              className={`min-w-0 flex-1 rounded-xl border px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] ${
                isLight
                  ? 'border-black/12 bg-[#f5f5f7] text-[#18181b]'
                  : 'border-white/12 bg-[#181922] text-white'
              }`}
            />
            <button
              type="button"
              onClick={applyCustom}
              className="cursor-pointer rounded-xl bg-[#7c3aed] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#6d28d9]"
            >
              {m.applyBtn}
            </button>
          </div>
          <p
            className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
          >
            {m.hint}
          </p>
        </>
      ) : null}
    </section>
  )
}
