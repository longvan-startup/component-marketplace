'use client'

import type { MangaSpread } from './spread-logic'
import './spread-nav-bar.css'

interface SpreadNavBarProps {
  spreads: readonly MangaSpread[]
  spreadIdx: number
  pageRange: string
  caption?: string
  prevLabel: string
  nextLabel: string
  pagePrefix: string
  onPrev: () => void
  onNext: () => void
  onJump: (index: number) => void
}

/** Bottom spread navigation strip with Prev/Next controls, range readout, caption, and jump dots. */
export function SpreadNavBar({
  spreads,
  spreadIdx,
  pageRange,
  caption,
  prevLabel,
  nextLabel,
  pagePrefix,
  onPrev,
  onNext,
  onJump,
}: SpreadNavBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <button type="button" disabled={spreadIdx === 0} onClick={onPrev} className="msr-nav-btn">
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
        <span>{prevLabel}</span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tabular-nums">{pageRange}</span>
          {caption ? (
            <span className="truncate text-[11px] text-[var(--msr-muted)]">{caption}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {spreads.map((sp) => (
            <button
              key={sp.left.id}
              type="button"
              aria-label={`${pagePrefix} ${sp.left.pageNumber}`}
              data-active={sp.index === spreadIdx ? 'true' : 'false'}
              onClick={() => onJump(sp.index)}
              className="msr-dot"
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        data-primary="true"
        disabled={spreadIdx >= spreads.length - 1}
        onClick={onNext}
        className="msr-nav-btn"
      >
        <span>{nextLabel}</span>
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
  )
}
