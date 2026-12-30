'use client'

/**
 * Manga Spread Reader — Physical 2-sided 3D book page-turn reader with live
 * drag-the-corner scrubbing, Lambertian lighting, cast shadows, and paper tones.
 */
import { type KeyboardEvent, type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { DEFAULT_MANGA_SPREAD_LABELS, type MangaSpreadLabels } from './spread-labels'
import { SpreadLeaf3D } from './spread-leaf-3d'
import {
  buildSpreads,
  clampSpreadIndex,
  DEFAULT_MANGA_PAGES,
  DEFAULT_MANGA_PAGES_VI,
  easePageTurn,
  type MangaPage,
} from './spread-logic'
import { SpreadPageFace } from './spread-page-face'

export type { MangaPage } from './spread-logic'
export type ReaderPaperTone = 'dark' | 'sepia' | 'crisp'

const PAPER_BG: Record<ReaderPaperTone, string> = {
  dark: '#f6f5f0',
  sepia: '#f1e5ce',
  crisp: '#ffffff',
}

interface ActiveTurn {
  dir: 'next' | 'prev'
  targetIdx: number
  progress: number
}

export function MangaSpreadReader({
  pages,
  chapterTitle,
  initialSpread = 0,
  turnDurationMs = 540,
  paperTone = 'dark',
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onSpreadChange,
}: {
  pages?: readonly MangaPage[]
  chapterTitle?: string
  initialSpread?: number
  turnDurationMs?: number
  paperTone?: ReaderPaperTone
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<MangaSpreadLabels>
  onSpreadChange?: (spreadIndex: number) => void
}) {
  const m: MangaSpreadLabels = { ...DEFAULT_MANGA_SPREAD_LABELS, ...labels }
  const isVi = m.pagePrefix !== DEFAULT_MANGA_SPREAD_LABELS.pagePrefix
  const resolvedPages =
    pages && pages.length > 0 ? pages : isVi ? DEFAULT_MANGA_PAGES_VI : DEFAULT_MANGA_PAGES
  const spreads = useMemo(() => buildSpreads(resolvedPages), [resolvedPages])

  const [spreadIdx, setSpreadIdx] = useState(() => clampSpreadIndex(initialSpread, spreads.length))
  const [tone, setTone] = useState<ReaderPaperTone>(paperTone)
  const [soundOn, setSoundOn] = useState(true)
  const [turn, setTurn] = useState<ActiveTurn | null>(null)
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null)

  const audioRef = useRef<AudioContext | null>(null)
  const bookRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<{ cancel: () => void } | null>(null)
  const dragRef = useRef<{
    active: boolean
    dir: 'next' | 'prev'
    targetIdx: number
    width: number
  }>({
    active: false,
    dir: 'next',
    targetIdx: 0,
    width: 1,
  })
  const turnRef = useRef<ActiveTurn | null>(null)
  turnRef.current = turn

  useEffect(() => {
    setTone(paperTone)
  }, [paperTone])

  useEffect(() => {
    setTone(theme === 'light' ? 'crisp' : 'dark')
  }, [theme])

  useEffect(() => {
    return () => animRef.current?.cancel()
  }, [])

  const animateTurn = (
    dir: 'next' | 'prev',
    targetIdx: number,
    fromP: number,
    toP: number,
    commit: boolean,
  ) => {
    animRef.current?.cancel()
    if (prefersReducedMotion()) {
      setTurn(null)
      if (commit) {
        setSpreadIdx(targetIdx)
        onSpreadChange?.(targetIdx)
      }
      return
    }
    const distance = Math.max(0.15, Math.abs(toP - fromP))
    const durSec = Math.max(0.14, (turnDurationMs / 1000) * distance)
    let elapsed = 0
    const loop = createFrameLoop((dt) => {
      elapsed += dt
      const t = Math.min(1, elapsed / durSec)
      const p = fromP + (toP - fromP) * easePageTurn(t)
      setTurn({ dir, targetIdx, progress: p })
      if (t >= 1) {
        loop.sleep()
        setTurn(null)
        if (commit) {
          setSpreadIdx(targetIdx)
          onSpreadChange?.(targetIdx)
        }
      }
    })
    animRef.current = { cancel: () => loop.sleep() }
    loop.wake()
  }

  const triggerTurn = (dir: 'next' | 'prev') => {
    const targetIdx = clampSpreadIndex(spreadIdx + (dir === 'next' ? 1 : -1), spreads.length)
    if (targetIdx === spreadIdx) return
    if (soundOn) playTactileClick(audioRef, dir === 'next' ? 'on' : 'off')
    animateTurn(dir, targetIdx, dir === 'next' ? 0 : 1, dir === 'next' ? 1 : 0, true)
  }

  const autoplayFnRef = useRef<() => void>(() => {})
  autoplayFnRef.current = () => {
    if (spreads.length <= 1) return
    const nextIdx = (spreadIdx + 1) % spreads.length
    const dir = nextIdx > spreadIdx ? 'next' : 'prev'
    animateTurn(dir, nextIdx, dir === 'next' ? 0 : 1, dir === 'next' ? 1 : 0, true)
  }

  useEffect(() => {
    if (!autoplayTick) return
    autoplayFnRef.current()
  }, [autoplayTick])

  const onBookDown = (e: PointerEvent<HTMLDivElement>) => {
    const box = bookRef.current?.getBoundingClientRect()
    if (!box) return
    const relX = (e.clientX - box.left) / box.width
    const dir: 'next' | 'prev' = relX >= 0.5 ? 'next' : 'prev'
    const targetIdx = clampSpreadIndex(spreadIdx + (dir === 'next' ? 1 : -1), spreads.length)
    if (targetIdx === spreadIdx) return
    animRef.current?.cancel()
    dragRef.current = { active: true, dir, targetIdx, width: box.width }
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = Math.max(0.02, Math.min(0.98, 1 - relX))
    setTurn({ dir, targetIdx, progress: p })
  }

  const onBookMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = bookRef.current?.getBoundingClientRect()
    if (!box) return
    const relX = (e.clientX - box.left) / box.width
    if (!dragRef.current.active) {
      setHoverSide(relX >= 0.72 ? 'right' : relX <= 0.28 ? 'left' : null)
      return
    }
    const p = Math.max(0.01, Math.min(0.99, 1 - relX))
    setTurn({ dir: dragRef.current.dir, targetIdx: dragRef.current.targetIdx, progress: p })
  }

  const onBookUp = () => {
    if (!dragRef.current.active) return
    const { dir, targetIdx } = dragRef.current
    dragRef.current.active = false
    const cur = turnRef.current?.progress ?? (dir === 'next' ? 0 : 1)
    const commit = dir === 'next' ? cur > 0.34 : cur < 0.66
    if (commit && soundOn) playTactileClick(audioRef, dir === 'next' ? 'on' : 'off')
    const goal = commit ? (dir === 'next' ? 1 : 0) : dir === 'next' ? 0 : 1
    animateTurn(dir, targetIdx, cur, goal, commit)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      triggerTurn('next')
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      triggerTurn('prev')
    }
  }

  const current = spreads[spreadIdx] ?? spreads[0]
  if (!current) return null
  const target = turn ? (spreads[turn.targetIdx] ?? current) : null

  const baseLeft = turn && turn.dir === 'prev' && target ? target.left : current.left
  const baseRight = turn && turn.dir === 'next' && target ? target.right : current.right
  const leafFront = turn ? (turn.dir === 'next' ? current.right : (target?.right ?? null)) : null
  const leafBack = turn ? (turn.dir === 'next' ? (target?.left ?? null) : current.left) : null

  const shellClass =
    tone === 'sepia'
      ? 'border-[#d6c3a3] bg-[#efe3cd] text-[#2b2118]'
      : tone === 'crisp'
        ? 'border-black/10 bg-[#faf9f5] text-[#18181b]'
        : 'border-white/10 bg-[#111218] text-[#f4f4f6]'

  const pageRange = current.right
    ? `${current.left.pageNumber}-${current.right.pageNumber} / ${resolvedPages.length}`
    : `${current.left.pageNumber} / ${resolvedPages.length}`

  return (
    <section
      aria-label={m.stageLabel}
      onKeyDown={onKeyDown}
      className={
        bare
          ? 'mx-auto flex w-full max-w-[780px] select-none flex-col gap-5'
          : `mx-auto flex w-full max-w-[640px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${shellClass}`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-tight">{chapterTitle ?? m.chapterHeading}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['dark', 'sepia', 'crisp'] as const).map((tKey) => (
              <button
                key={tKey}
                type="button"
                aria-pressed={tone === tKey}
                onClick={() => setTone(tKey)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  tone === tKey
                    ? 'border-[#7c3aed] bg-[#7c3aed] text-white'
                    : 'border-current/20 bg-current/5 opacity-75 hover:opacity-100'
                }`}
              >
                {tKey === 'dark' ? m.toneDark : tKey === 'sepia' ? m.toneSepia : m.toneCrisp}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={soundOn}
              onClick={() => setSoundOn((s) => !s)}
              className="cursor-pointer rounded-full border border-current/20 bg-current/5 px-2.5 py-1 font-mono text-[10.5px] font-medium opacity-80 hover:opacity-100"
            >
              {soundOn ? m.soundOn : m.soundOff}
            </button>
          </div>
        </div>
      ) : null}

      {/* Physical book outer bezel with stacked page-thickness edges */}
      <div style={{ perspective: '1600px' }} className="w-full px-1">
        <div
          ref={bookRef}
          onPointerDown={onBookDown}
          onPointerMove={onBookMove}
          onPointerUp={onBookUp}
          onPointerCancel={onBookUp}
          onPointerLeave={() => setHoverSide(null)}
          className={`relative mx-auto grid aspect-[16/10] w-full cursor-grab touch-pan-y grid-cols-2 overflow-visible rounded-xl border-2 border-[#27272a] bg-white shadow-[-4px_0_0_#d4d4d8,4px_0_0_#d4d4d8,-7px_0_0_#a1a1aa,7px_0_0_#a1a1aa,0_22px_48px_rgba(0,0,0,0.42)] active:cursor-grabbing ${
            bare ? 'max-w-[700px]' : 'max-w-[548px]'
          }`}
        >
          <div className="h-full overflow-hidden rounded-l-[10px]">
            <SpreadPageFace
              page={baseLeft}
              side="left"
              paperBg={PAPER_BG[tone]}
              pagePrefix={m.pagePrefix}
            />
          </div>
          <div className="h-full overflow-hidden rounded-r-[10px]">
            <SpreadPageFace
              page={baseRight}
              side="right"
              paperBg={PAPER_BG[tone]}
              pagePrefix={m.pagePrefix}
            />
          </div>

          {/* Center binding spine crease */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-3 -translate-x-1/2 bg-linear-to-r from-black/20 via-black/35 to-black/15 opacity-55"
          />

          {/* Interactive corner peel cue when hovering right/left edge */}
          {!turn && hoverSide === 'right' && spreadIdx < spreads.length - 1 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 z-20 size-9 rounded-tl-xl bg-linear-to-tl from-zinc-400/90 via-white to-zinc-200 shadow-[-4px_-4px_12px_rgba(0,0,0,0.28)]"
            />
          ) : null}
          {!turn && hoverSide === 'left' && spreadIdx > 0 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 z-20 size-9 rounded-tr-xl bg-linear-to-tr from-zinc-400/90 via-white to-zinc-200 shadow-[4px_-4px_12px_rgba(0,0,0,0.28)]"
            />
          ) : null}

          {turn ? (
            <SpreadLeaf3D
              frontPage={leafFront}
              backPage={leafBack}
              progress={turn.progress}
              paperBg={PAPER_BG[tone]}
              pagePrefix={m.pagePrefix}
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={spreadIdx === 0}
          onClick={() => triggerTurn('prev')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-current/20 bg-current/5 px-3.5 py-2 text-xs font-bold transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M10 3.5 5.5 8 10 12.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{m.prevSpread}</span>
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="font-mono text-xs font-bold">{pageRange}</p>
          <p className="truncate text-[11px] opacity-70">{current.left.caption}</p>
        </div>

        <button
          type="button"
          disabled={spreadIdx >= spreads.length - 1}
          onClick={() => triggerTurn('next')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#7c3aed] px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span>{m.nextSpread}</span>
          <svg
            viewBox="0 0 16 16"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 3.5 10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {!bare ? <p className="text-center font-mono text-[10.5px] opacity-65">{m.hint}</p> : null}
    </section>
  )
}
