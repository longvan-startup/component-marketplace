'use client'

import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Split-Flap Departure Board — Mechanical Solari matte-steel hinged character
 * tiles with 3D folding top leaves via Web Animations API + custom user text input.
 * Uses button/keydown handlers (never form submit) so custom text works inside
 * strict sandbox="allow-scripts" iframes. Honors prefers-reduced-motion.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import {
  createEmptyFlapRow,
  FLAP_COLUMNS,
  type FlapTileState,
  normalizeFlapRow,
  patchFlapTile,
  planFlapSequence,
  splitCustomFlapRows,
} from './split-flap-engine'

const ROW_KEYS = ['r0', 'r1'] as const
const COL_KEYS = Array.from({ length: FLAP_COLUMNS }, (_, idx) => `c${idx}`)

export function SplitFlapBoard({
  flipMs = 75,
  cascade = 32,
  theme,
  bare = false,
  initialLines = ['LUVA STUDIO', 'READY 60FPS'],
}: {
  flipMs?: number
  cascade?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  initialLines?: readonly [string, string]
}) {
  const m = useMessages().craft.flap
  const runtimeTheme = useRuntimeTheme()
  const light = (theme ?? runtimeTheme) === 'light'
  const [input, setInput] = useState('')
  const [rows, setRows] = useState<[FlapTileState[], FlapTileState[]]>(() => [
    createEmptyFlapRow(),
    createEmptyFlapRow(),
  ])
  const currentTextRef = useRef<[string, string]>([
    ' '.repeat(FLAP_COLUMNS),
    ' '.repeat(FLAP_COLUMNS),
  ])
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const leafRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) clearTimeout(t)
    timersRef.current.clear()
  }, [])

  const flipBoard = useCallback(
    (raw0: string, raw1: string) => {
      clearTimers()
      const targets: [string, string] = [normalizeFlapRow(raw0), normalizeFlapRow(raw1)]
      if (prefersReducedMotion()) {
        currentTextRef.current = targets
        setRows([
          Array.from(targets[0], (ch) => ({ current: ch, next: ch, flipping: false })),
          Array.from(targets[1], (ch) => ({ current: ch, next: ch, flipping: false })),
        ])
        return
      }

      for (let r = 0; r < 2; r += 1) {
        const curRow = currentTextRef.current[r] ?? ' '.repeat(FLAP_COLUMNS)
        const tgtRow = targets[r] ?? ' '.repeat(FLAP_COLUMNS)
        for (let c = 0; c < FLAP_COLUMNS; c += 1) {
          const seq = planFlapSequence(curRow[c] ?? ' ', tgtRow[c] ?? ' ', c, r)
          if (seq.length === 0) continue
          seq.forEach((glyph, stepIdx) => {
            const delay = c * cascade + stepIdx * (flipMs + 10)
            const tStart = setTimeout(() => {
              setRows((prev) =>
                patchFlapTile(prev, r, c, (cur) => ({
                  current: cur.current,
                  next: glyph,
                  flipping: true,
                })),
              )
              leafRefs.current[`${r}-${c}`]?.animate(
                [
                  { transform: 'rotateX(0deg)', filter: 'brightness(1)' },
                  { transform: 'rotateX(-95deg)', filter: 'brightness(0.45)' },
                ],
                { duration: flipMs, easing: 'ease-in' },
              )
              const tEnd = setTimeout(() => {
                setRows((prev) =>
                  patchFlapTile(prev, r, c, () => ({
                    current: glyph,
                    next: glyph,
                    flipping: false,
                  })),
                )
                timersRef.current.delete(tEnd)
              }, flipMs)
              timersRef.current.add(tEnd)
              timersRef.current.delete(tStart)
            }, delay)
            timersRef.current.add(tStart)
          })
        }
      }
      currentTextRef.current = targets
    },
    [cascade, clearTimers, flipMs],
  )

  const [line0, line1] = initialLines
  useEffect(() => {
    flipBoard(line0, line1)
    return clearTimers
  }, [clearTimers, flipBoard, line0, line1])

  const submitCustom = () => {
    const [row0, row1] = splitCustomFlapRows(input)
    flipBoard(row0, row1)
  }

  return (
    <section
      aria-label={m.boardLabel}
      className={
        bare
          ? 'flex w-full flex-col items-center gap-4'
          : `flex w-full flex-col items-center gap-4 rounded-[22px] border px-2.5 py-5 transition-colors duration-200 sm:gap-5 sm:px-6 sm:py-7 ${
              light
                ? 'border-black/10 bg-[#f1efe9] text-[#18181b] shadow-[0_18px_40px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#1a1918] text-[#f3f1ec] shadow-[0_18px_40px_rgba(0,0,0,0.45)]'
            }`
      }
    >
      <div
        className={`flex w-full max-w-[464px] flex-col gap-2 rounded-[14px] border p-2 sm:gap-2.5 sm:p-4 ${
          light
            ? 'border-black/10 bg-[#e2dfd6] shadow-[inset_0_2px_8px_rgba(0,0,0,0.12)]'
            : 'border-white/10 bg-[#111110] shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)]'
        }`}
      >
        {rows.map((row, rIdx) => (
          <div key={ROW_KEYS[rIdx]} className="grid w-full grid-cols-11 gap-[3px] sm:gap-1.5">
            {row.map((tile, cIdx) => (
              <div
                key={COL_KEYS[cIdx]}
                className={`relative h-8 w-full rounded-[4px] text-center font-mono text-[15px] font-bold leading-8 [perspective:260px] min-[400px]:h-9 min-[400px]:text-lg min-[400px]:leading-9 sm:h-12 sm:rounded-[5px] sm:text-[26px] sm:leading-[48px] ${
                  light
                    ? 'bg-[#faf9f5] text-[#18181b] shadow-[0_2px_4px_rgba(24,24,27,0.14),inset_0_1px_0_rgba(255,255,255,0.9)]'
                    : 'bg-[#1f1e1d] text-[#f4f1ea] shadow-[0_2px_4px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]'
                }`}
              >
                <span
                  className={`absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[4px] sm:rounded-t-[5px] ${
                    light
                      ? 'bg-linear-to-b from-[#ffffff] to-[#f2f0ea]'
                      : 'bg-linear-to-b from-[#282725] to-[#1f1e1c]'
                  }`}
                >
                  {tile.next}
                </span>
                <span
                  className={`absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[4px] sm:rounded-b-[5px] ${
                    light
                      ? 'bg-linear-to-b from-[#edeae2] to-[#f8f7f3]'
                      : 'bg-linear-to-b from-[#1b1a19] to-[#232220]'
                  }`}
                >
                  <span className="block -translate-y-1/2">{tile.current}</span>
                </span>
                <div
                  ref={(el) => {
                    leafRefs.current[`${rIdx}-${cIdx}`] = el
                  }}
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-1/2 origin-bottom overflow-hidden rounded-t-[4px] [backface-visibility:hidden] sm:rounded-t-[5px] ${
                    light
                      ? 'bg-linear-to-b from-[#ffffff] to-[#f3f1eb]'
                      : 'bg-linear-to-b from-[#2d2c29] to-[#21201e]'
                  }`}
                >
                  {tile.current}
                </div>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1.5px] ${
                    light
                      ? 'bg-black/15 shadow-[0_1px_0_rgba(255,255,255,0.8)]'
                      : 'bg-[#0a0a09] shadow-[0_1px_0_rgba(255,255,255,0.06)]'
                  }`}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {!bare ? (
        <fieldset
          aria-label={m.inputLabel}
          className="flex w-full max-w-[600px] flex-wrap items-center justify-center gap-2 border-0 p-0"
        >
          {m.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              data-flap-preset=""
              onClick={() => flipBoard(preset.row0, preset.row1)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-[background-color,transform] duration-150 active:scale-[0.96] sm:px-3 sm:text-[11.5px] ${
                light
                  ? 'border-black/12 bg-white text-[#27272a] hover:bg-[#fafaf8]'
                  : 'border-white/14 bg-[#252422] text-[#ebe8e1] hover:bg-[#32302d]'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <div className="flex w-full max-w-[320px] items-center justify-center gap-2 sm:w-auto">
            <input
              type="text"
              enterKeyHint="go"
              maxLength={FLAP_COLUMNS * 2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  submitCustom()
                }
              }}
              aria-label={m.inputLabel}
              placeholder={m.placeholder}
              className={`h-9 min-w-0 flex-1 rounded-lg border px-2.5 font-mono text-xs uppercase focus:border-amber-500 focus:outline-none sm:h-8.5 sm:w-40 sm:flex-none ${
                light
                  ? 'border-black/15 bg-white text-[#18181b] placeholder:text-[#8c8a84]'
                  : 'border-white/18 bg-[#121211] text-[#f4f1ea] placeholder:text-[#78746d]'
              }`}
            />
            <button
              type="button"
              data-flap-submit=""
              onClick={submitCustom}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-amber-500 bg-amber-600 px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#111] transition-[background-color,transform] duration-150 hover:bg-amber-500 active:scale-[0.96]"
            >
              {m.flipAction}
            </button>
          </div>
        </fieldset>
      ) : null}
    </section>
  )
}
