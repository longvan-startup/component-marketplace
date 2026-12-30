'use client'

import type { MangaPage } from './spread-logic'

interface SpreadPageFaceProps {
  page: MangaPage | null
  side: 'left' | 'right'
  paperBg: string
  pagePrefix: string
}

/** Single manga page face inside a two-page spread: renders real page ink art blended onto paper stock. */
export function SpreadPageFace({ page, side, paperBg, pagePrefix }: SpreadPageFaceProps) {
  const gutterClass = side === 'left' ? 'msr-face-left' : 'msr-face-right'

  if (!page) {
    return (
      <div
        style={{ backgroundColor: paperBg }}
        className={`flex h-full items-center justify-center p-4 text-xs font-medium text-[#8a8275] ${gutterClass}`}
      >
        —
      </div>
    )
  }

  if (page.imageUrl) {
    return (
      <div
        style={{ backgroundColor: paperBg }}
        className={`relative h-full overflow-hidden ${gutterClass}`}
      >
        <img
          src={page.imageUrl}
          alt={page.alt ?? `${pagePrefix} ${page.pageNumber}`}
          className="h-full w-full object-cover mix-blend-multiply"
        />
        <span
          className={`pointer-events-none absolute bottom-2 rounded bg-[#181614]/75 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#f7f3ea] ${
            side === 'left' ? 'left-2.5' : 'right-2.5'
          }`}
        >
          {String(page.pageNumber).padStart(2, '0')}
        </span>
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: paperBg }}
      className={`flex h-full flex-col justify-between p-5 text-[#1f1c19] ${gutterClass}`}
    >
      <div className="flex flex-1 items-center justify-center rounded border border-[#1f1c19]/20 p-4 text-center">
        <p className="text-sm font-medium leading-relaxed">{page.dialogue ?? page.caption ?? ''}</p>
      </div>
      <p
        className={`text-[10px] font-semibold tabular-nums text-[#6d6558] ${side === 'left' ? 'text-left' : 'text-right'}`}
      >
        {pagePrefix} {String(page.pageNumber).padStart(2, '0')}
      </p>
    </div>
  )
}
