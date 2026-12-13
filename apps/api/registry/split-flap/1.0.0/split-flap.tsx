'use client'

/**
 * Split-Flap Departure Board — Mechanical Solari matte-steel hinged character
 * tiles with 3D folding top leaves via Web Animations API + custom user text input.
 * Honors prefers-reduced-motion by snapping characters directly.
 */
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './frame-loop'
import { FLAP_COLUMNS, normalizeFlapRow, planFlapSequence } from './split-flap-engine'

const ROW_KEYS = ['r0', 'r1'] as const
const COL_KEYS = Array.from({ length: FLAP_COLUMNS }, (_, idx) => `c${idx}`)

interface FlapTileState {
  current: string
  next: string
  flipping: boolean
}

const DEFAULT_LABELS = {
  boardLabel: 'Mechanical Solari split-flap board',
  inputLabel: 'Type text to flip on the board',
  placeholder: 'TYPE YOUR TEXT',
  flipAction: 'Flip board',
  presets: [
    { label: 'LUVA STUDIO', row0: 'LUVA STUDIO', row1: 'READY 60FPS' },
    { label: 'DEPLOY v2.4', row0: 'DEPLOY V2.4', row1: 'STATUS LIVE' },
    { label: 'TOKYO GATE', row0: 'TOKYO 23:45', row1: 'GATE B12 OK' },
  ],
}

export function SplitFlapBoard({
  flipMs = 75,
  cascade = 32,
}: {
  flipMs?: number
  cascade?: number
}) {
  const m = DEFAULT_LABELS
  const [input, setInput] = useState('')
  const [rows, setRows] = useState<[FlapTileState[], FlapTileState[]]>(() => [
    Array.from({ length: FLAP_COLUMNS }, () => ({ current: ' ', next: ' ', flipping: false })),
    Array.from({ length: FLAP_COLUMNS }, () => ({ current: ' ', next: ' ', flipping: false })),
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
              setRows((prev) => {
                const copy: [FlapTileState[], FlapTileState[]] = [[...prev[0]], [...prev[1]]]
                const rowTarget = copy[r]
                const prevTile = rowTarget?.[c]
                if (!rowTarget || !prevTile) return prev
                rowTarget[c] = { current: prevTile.current, next: glyph, flipping: true }
                return copy
              })
              const leaf = leafRefs.current[`${r}-${c}`]
              leaf?.animate(
                [
                  { transform: 'rotateX(0deg)', filter: 'brightness(1)' },
                  { transform: 'rotateX(-95deg)', filter: 'brightness(0.45)' },
                ],
                { duration: flipMs, easing: 'ease-in' },
              )
              const tEnd = setTimeout(() => {
                setRows((prev) => {
                  const copy: [FlapTileState[], FlapTileState[]] = [[...prev[0]], [...prev[1]]]
                  const rowTarget = copy[r]
                  if (rowTarget) rowTarget[c] = { current: glyph, next: glyph, flipping: false }
                  return copy
                })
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

  useEffect(() => {
    flipBoard('LUVA STUDIO', 'READY 60FPS')
    return clearTimers
  }, [clearTimers, flipBoard])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const clean = input.trim() || 'HELLO LUVA'
    flipBoard(clean, 'CUSTOM FLIP')
  }

  return (
    <section
      aria-label={m.boardLabel}
      className="flex w-full flex-col items-center gap-5 rounded-[22px] border border-white/10 bg-[#1a1918] px-4 py-7 text-[#f3f1ec] shadow-[0_18px_40px_rgba(0,0,0,0.45)] sm:px-6"
    >
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-white/10 bg-[#111110] p-3.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)] sm:p-4">
        {rows.map((row, rIdx) => (
          <div key={ROW_KEYS[rIdx]} className="flex gap-1 sm:gap-1.5">
            {row.map((tile, cIdx) => (
              <div
                key={COL_KEYS[cIdx]}
                className="relative h-9 w-[23px] rounded-[5px] bg-[#1f1e1d] text-center font-mono text-lg font-bold leading-9 text-[#f4f1ea] shadow-[0_2px_4px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)] [perspective:260px] sm:h-12 sm:w-[34px] sm:text-[26px] sm:leading-[48px]"
              >
                <span className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[5px] bg-linear-to-b from-[#282725] to-[#1f1e1c]">
                  {tile.next}
                </span>
                <span className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[5px] bg-linear-to-b from-[#1b1a19] to-[#232220]">
                  <span className="block -translate-y-1/2">{tile.current}</span>
                </span>
                <div
                  ref={(el) => {
                    leafRefs.current[`${rIdx}-${cIdx}`] = el
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1/2 origin-bottom overflow-hidden rounded-t-[5px] bg-linear-to-b from-[#2d2c29] to-[#21201e] [backface-visibility:hidden]"
                >
                  {tile.current}
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1.5px] bg-[#0a0a09] shadow-[0_1px_0_rgba(255,255,255,0.06)]"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <form
        onSubmit={onSubmit}
        className="flex w-full max-w-[600px] flex-wrap items-center justify-center gap-2"
      >
        {m.presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => flipBoard(preset.row0, preset.row1)}
            className="cursor-pointer rounded-lg border border-white/14 bg-[#252422] px-3 py-1.5 font-mono text-[11.5px] font-semibold text-[#ebe8e1] transition-[background-color,transform] duration-150 hover:bg-[#32302d] active:scale-[0.96]"
          >
            {preset.label}
          </button>
        ))}
        <input
          type="text"
          maxLength={FLAP_COLUMNS}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label={m.inputLabel}
          placeholder={m.placeholder}
          className="h-8.5 w-40 rounded-lg border border-white/18 bg-[#121211] px-2.5 font-mono text-xs uppercase text-[#f4f1ea] placeholder:text-[#78746d] focus:border-amber-500 focus:outline-none"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-amber-500 bg-amber-600 px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#111] transition-[background-color,transform] duration-150 hover:bg-amber-500 active:scale-[0.96]"
        >
          {m.flipAction} ↵
        </button>
      </form>
    </section>
  )
}
