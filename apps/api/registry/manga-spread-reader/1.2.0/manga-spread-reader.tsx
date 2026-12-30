'use client'

/**
 * Manga Spread Reader — Physical 2-sided 3D book page-turn reader on a warm
 * walnut reading desk with illustrated ink spreads, corner drag, and paper lighting.
 */
import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_MANGA_SPREAD_LABELS, type MangaSpreadLabels } from './spread-labels'
import { SpreadLeaf3D } from './spread-leaf-3d'
import {
  buildSpreads,
  DEFAULT_MANGA_PAGES,
  DEFAULT_MANGA_PAGES_VI,
  type MangaPage,
} from './spread-logic'
import { SpreadNavBar } from './spread-nav-bar'
import { SpreadPageFace } from './spread-page-face'
import { useBookTurn } from './use-book-turn'
import './manga-spread-reader.css'

export type { MangaSpreadLabels } from './spread-labels'
export type { MangaPage } from './spread-logic'
export type ReaderPaperTone = 'dark' | 'sepia' | 'crisp'

const PAPER_BG: Record<ReaderPaperTone, string> = {
  dark: '#f2ece0',
  sepia: '#efe2c7',
  crisp: '#fcfbf7',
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
  const [tone, setTone] = useState<ReaderPaperTone>(paperTone)

  useEffect(() => {
    setTone(paperTone)
  }, [paperTone])

  useEffect(() => {
    setTone(theme === 'light' ? 'crisp' : 'dark')
  }, [theme])

  const {
    bookRef,
    spreadIdx,
    turn,
    hoverSide,
    setHoverSide,
    goToSpread,
    triggerTurn,
    onBookDown,
    onBookMove,
    onBookUp,
    onKeyDown,
  } = useBookTurn({
    spreadCount: spreads.length,
    initialSpread,
    turnDurationMs,
    autoplayTick,
    onSpreadChange,
  })

  const current = spreads[spreadIdx] ?? spreads[0]
  if (!current) return null
  const target = turn ? (spreads[turn.targetIdx] ?? current) : null

  const baseLeft = turn && turn.dir === 'prev' && target ? target.left : current.left
  const baseRight = turn && turn.dir === 'next' && target ? target.right : current.right
  const leafFront = turn ? (turn.dir === 'next' ? current.right : (target?.right ?? null)) : null
  const leafBack = turn ? (turn.dir === 'next' ? (target?.left ?? null) : current.left) : null
  const pageRange = current.right
    ? `${current.left.pageNumber}–${current.right.pageNumber} / ${resolvedPages.length}`
    : `${current.left.pageNumber} / ${resolvedPages.length}`

  return (
    <section
      aria-label={m.stageLabel}
      data-tone={tone}
      data-bare={bare ? 'true' : 'false'}
      onKeyDown={onKeyDown}
      className="msr-root msr-sheet flex min-w-0 select-none flex-col gap-4"
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13.5px] font-bold tracking-tight">
            {chapterTitle ?? m.chapterHeading}
          </h2>
          <fieldset className="msr-tones" aria-label={m.stageLabel}>
            {(['dark', 'sepia', 'crisp'] as const).map((tKey) => (
              <button
                key={tKey}
                type="button"
                aria-pressed={tone === tKey}
                data-active={tone === tKey ? 'true' : 'false'}
                onClick={() => setTone(tKey)}
                className="msr-tone-btn"
              >
                {tKey === 'dark' ? m.toneDark : tKey === 'sepia' ? m.toneSepia : m.toneCrisp}
              </button>
            ))}
          </fieldset>
        </div>
      ) : null}

      <div style={{ perspective: '1600px' }} className="w-full px-1.5">
        <div
          ref={bookRef}
          onPointerDown={onBookDown}
          onPointerMove={onBookMove}
          onPointerUp={onBookUp}
          onPointerCancel={onBookUp}
          onPointerLeave={() => setHoverSide(null)}
          className="msr-book"
        >
          <div className="h-full overflow-hidden rounded-l-[4px]">
            <SpreadPageFace
              page={baseLeft}
              side="left"
              paperBg={PAPER_BG[tone]}
              pagePrefix={m.pagePrefix}
            />
          </div>
          <div className="h-full overflow-hidden rounded-r-[4px]">
            <SpreadPageFace
              page={baseRight}
              side="right"
              paperBg={PAPER_BG[tone]}
              pagePrefix={m.pagePrefix}
            />
          </div>

          <span aria-hidden="true" className="msr-spine" />

          {!turn && hoverSide === 'right' && spreadIdx < spreads.length - 1 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 z-20 size-9 rounded-tl-xl bg-linear-to-tl from-[#a8a092]/90 via-[#f8f4ec] to-[#ddd6c8] shadow-[-4px_-4px_12px_rgba(0,0,0,0.28)]"
            />
          ) : null}
          {!turn && hoverSide === 'left' && spreadIdx > 0 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 z-20 size-9 rounded-tr-xl bg-linear-to-tr from-[#a8a092]/90 via-[#f8f4ec] to-[#ddd6c8] shadow-[4px_-4px_12px_rgba(0,0,0,0.28)]"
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

      <SpreadNavBar
        spreads={spreads}
        spreadIdx={spreadIdx}
        pageRange={pageRange}
        caption={current.left.caption}
        prevLabel={m.prevSpread}
        nextLabel={m.nextSpread}
        pagePrefix={m.pagePrefix}
        onPrev={() => triggerTurn('prev')}
        onNext={() => triggerTurn('next')}
        onJump={goToSpread}
      />
    </section>
  )
}
