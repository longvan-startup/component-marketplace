'use client'

import { type PointerEvent, useState } from 'react'
import { computeCoverTilt, type MangaVolume } from './shelf-logic'

interface VolumeCardProps {
  volume: MangaVolume
  selected: boolean
  saved: boolean
  tiltStrength: number
  bookmarkLabel: string
  onSelect: () => void
  onToggleBookmark: () => void
}

/** 3D tankobon volume cover with physical spine groove, paper edge block, progress bar, and bookmark ribbon. */
export function ShelfVolumeCard({
  volume,
  selected,
  saved,
  tiltStrength,
  bookmarkLabel,
  onSelect,
  onToggleBookmark,
}: VolumeCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, gx: 50, gy: 50, active: false })

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    const { rotateX, rotateY } = computeCoverTilt(nx, ny, tiltStrength)
    setTilt({ rotateX, rotateY, gx: nx * 100, gy: ny * 100, active: true })
  }

  const fallbackBg = `linear-gradient(155deg, ${volume.gradientFrom ?? '#3f3a34'}, ${volume.gradientTo ?? '#171614'} 88%)`

  return (
    <div style={{ perspective: '920px' }} className="min-w-0 pr-1.5">
      <div
        data-selected={selected ? 'true' : 'false'}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ rotateX: 0, rotateY: 0, gx: 50, gy: 50, active: false })}
        style={{
          transform: tilt.active
            ? `rotateY(${tilt.rotateY}deg) rotateX(${tilt.rotateX}deg) translateY(-4px)`
            : 'none',
          background: volume.coverImageUrl ? '#181614' : fallbackBg,
        }}
        className="mvs-book p-2.5"
      >
        {volume.coverImageUrl ? (
          <img
            src={volume.coverImageUrl}
            alt={volume.title}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center">
            <span className="text-sm font-bold tracking-tight text-white/90">{volume.title}</span>
          </div>
        )}

        <span aria-hidden="true" className="mvs-spine" />

        <span
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.26), transparent 62%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />

        <div className="relative z-20 flex items-start justify-between gap-1">
          <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {volume.chapterLabel}
          </span>
          <button
            type="button"
            data-saved={saved ? 'true' : 'false'}
            aria-pressed={saved}
            aria-label={bookmarkLabel}
            onClick={(e) => {
              e.stopPropagation()
              onToggleBookmark()
            }}
            className="mvs-bookmark"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-3.5"
              fill={saved ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M5.5 3.5h9a1 1 0 0 1 1 1v12.5L10 13.8 4.5 17V4.5a1 1 0 0 1 1-1Z" />
            </svg>
          </button>
        </div>

        <div className="relative z-20 -mx-2.5 -mb-2.5 bg-linear-to-t from-black/88 via-black/58 to-transparent px-2.5 pb-2.5 pt-8">
          <p className="truncate text-[12px] font-bold leading-tight text-white">{volume.title}</p>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white"
              style={{ width: `${Math.max(0, Math.min(100, volume.progressPercent))}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-1 text-[10px] text-white/85">
            <span>{volume.volumeLabel}</span>
            <span>{volume.progressPercent}%</span>
          </div>
        </div>

        <button
          type="button"
          aria-label={`${volume.title} ${volume.volumeLabel}`}
          onClick={onSelect}
          className="mvs-book-hit absolute inset-0 z-10 cursor-pointer rounded-r-[9px]"
        />
      </div>
    </div>
  )
}
