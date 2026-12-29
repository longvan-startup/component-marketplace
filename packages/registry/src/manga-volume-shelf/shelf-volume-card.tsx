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

function CoverMotifArt({ motif }: { motif: MangaVolume['coverMotif'] }) {
  if (motif === 'horizon') {
    return (
      <svg viewBox="0 0 100 100" className="size-20 opacity-90" aria-hidden="true">
        <circle cx="50" cy="46" r="22" fill="rgba(255,255,255,0.22)" />
        <circle cx="50" cy="46" r="14" fill="rgba(254,243,199,0.85)" />
        <path
          d="M10 66h80M18 74h64M28 82h44"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  if (motif === 'cyber') {
    return (
      <svg viewBox="0 0 100 100" className="size-20 opacity-90" aria-hidden="true">
        <polygon
          points="50,14 84,34 84,68 50,86 16,68 16,34"
          fill="none"
          stroke="rgba(186,230,253,0.75)"
          strokeWidth="2.5"
        />
        <polygon
          points="50,28 70,40 70,62 50,74 30,62 30,40"
          fill="rgba(56,189,248,0.28)"
          stroke="#fff"
          strokeWidth="2"
        />
        <path d="M12 24 88 76" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      </svg>
    )
  }
  if (motif === 'canopy') {
    return (
      <svg viewBox="0 0 100 100" className="size-20 opacity-90" aria-hidden="true">
        <circle cx="68" cy="28" r="12" fill="rgba(209,250,229,0.85)" />
        <polygon
          points="50,26 82,78 18,78"
          fill="rgba(16,185,129,0.35)"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="2.2"
        />
        <polygon points="34,44 58,78 10,78" fill="rgba(255,255,255,0.18)" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 100 100" className="size-20 opacity-90" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="24"
        fill="none"
        stroke="rgba(221,214,254,0.6)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle cx="50" cy="50" r="16" fill="rgba(196,181,253,0.9)" />
      <circle cx="57" cy="45" r="14" fill="#2e1065" />
      <path d="M16 78 84 22" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/** 3D manga tankobon cover card with spine highlight, cursor glare, progress bar, and bookmark toggle. */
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

  return (
    <div style={{ perspective: '900px' }} className="min-w-0">
      <div
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ rotateX: 0, rotateY: 0, gx: 50, gy: 50, active: false })}
        style={{
          transform: tilt.active
            ? `rotateY(${tilt.rotateY}deg) rotateX(${tilt.rotateX}deg) translateY(-4px)`
            : 'none',
          background: volume.coverImageUrl
            ? '#09090b'
            : `linear-gradient(155deg, ${volume.gradientFrom}, ${volume.gradientTo} 86%)`,
        }}
        className={`relative flex aspect-[2/3] flex-col justify-between overflow-hidden rounded-l-[4px] rounded-r-xl border p-2.5 text-white shadow-[-5px_10px_22px_rgba(0,0,0,0.42)] transition-transform duration-150 ease-out ${
          selected ? 'border-[#a78bfa] ring-2 ring-[#7c3aed]/50' : 'border-white/15'
        }`}
      >
        {volume.coverImageUrl ? (
          <img
            src={volume.coverImageUrl}
            alt={volume.title}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
          />
        ) : null}

        {/* Physical book spine crease */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-linear-to-r from-black/50 via-white/18 to-transparent"
        />

        {/* Specular pointer glare */}
        <span
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 62%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />

        <div className="relative z-20 flex items-start justify-between gap-1">
          <span className="rounded-full border border-white/20 bg-zinc-950/75 px-2 py-0.5 font-mono text-[10px] font-bold">
            {volume.chapterLabel}
          </span>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={bookmarkLabel}
            onClick={(e) => {
              e.stopPropagation()
              onToggleBookmark()
            }}
            className={`grid size-7 cursor-pointer place-items-center rounded-full border transition-transform active:scale-90 ${
              saved
                ? 'border-rose-400 bg-rose-500 text-white'
                : 'border-white/25 bg-zinc-950/75 text-white/85 hover:text-white'
            }`}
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

        {!volume.coverImageUrl ? (
          <div className="pointer-events-none relative z-10 flex items-center justify-center">
            <CoverMotifArt motif={volume.coverMotif} />
          </div>
        ) : null}

        <div className="relative z-20 rounded-lg bg-linear-to-t from-black/85 via-black/45 to-transparent p-1.5">
          <p className="truncate text-xs font-extrabold leading-tight">{volume.title}</p>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white"
              style={{ width: `${Math.max(0, Math.min(100, volume.progressPercent))}%` }}
            />
          </div>
          <p className="mt-1 font-mono text-[9.5px] text-white/80">
            {volume.volumeLabel} · {volume.progressPercent}%
          </p>
        </div>

        <button
          type="button"
          aria-label={`${volume.title} ${volume.volumeLabel}`}
          onClick={onSelect}
          className="absolute inset-0 z-10 cursor-pointer rounded-r-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
        />
      </div>
    </div>
  )
}
