'use client'

import type { MangaPage } from './spread-logic'

interface SpreadPageFaceProps {
  page: MangaPage | null
  side: 'left' | 'right'
  paperBg: string
  pagePrefix: string
}

/** Single manga page face inside a two-page spread: renders real imageUrl when provided or inked storyboard panels. */
export function SpreadPageFace({ page, side, paperBg, pagePrefix }: SpreadPageFaceProps) {
  const gutterShadow =
    side === 'left'
      ? 'border-r border-black/15 shadow-[inset_-14px_0_20px_rgba(0,0,0,0.12)]'
      : 'shadow-[inset_14px_0_20px_rgba(0,0,0,0.12)]'

  if (!page) {
    return (
      <div
        style={{ backgroundColor: paperBg }}
        className={`flex h-full items-center justify-center p-3 font-mono text-[10px] text-zinc-400 ${gutterShadow}`}
      >
        END
      </div>
    )
  }

  if (page.imageUrl) {
    return (
      <div
        style={{ backgroundColor: paperBg }}
        className={`relative h-full overflow-hidden ${gutterShadow}`}
      >
        <img
          src={page.imageUrl}
          alt={page.alt ?? `${pagePrefix} ${page.pageNumber}`}
          className="h-full w-full object-cover"
        />
        <span className="absolute bottom-1.5 right-2 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
          {String(page.pageNumber).padStart(2, '0')}
        </span>
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: paperBg }}
      className={`flex h-full flex-col gap-1.5 p-2 text-[#18181b] sm:gap-2 sm:p-2.5 ${gutterShadow}`}
    >
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden rounded-[3px] border-2 border-[#18181b] p-2 text-center"
        style={{
          backgroundColor: page.tint,
          backgroundImage: 'radial-gradient(rgba(24,24,27,0.15) 1px, transparent 1px)',
          backgroundSize: '6px 6px',
        }}
      >
        <span className="rounded-full border-2 border-[#18181b] bg-white px-2.5 py-1 text-[10px] font-extrabold leading-tight text-[#18181b] shadow-[2px_2px_0_#18181b] sm:text-[11px]">
          {page.dialogue}
        </span>
      </div>

      <div className="relative flex h-[38%] items-center justify-center overflow-hidden rounded-[3px] border-2 border-[#18181b] bg-[#18181b] px-2 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-22deg, #ffffff 0 2px, transparent 2px 10px)',
          }}
        />
        <span className="relative font-mono text-sm font-black tracking-tight text-white sm:text-base">
          {page.sfx}
        </span>
      </div>

      <p className="text-right font-mono text-[9.5px] font-bold tracking-wider text-zinc-500">
        {pagePrefix.toUpperCase()} {String(page.pageNumber).padStart(2, '0')}
      </p>
    </div>
  )
}
