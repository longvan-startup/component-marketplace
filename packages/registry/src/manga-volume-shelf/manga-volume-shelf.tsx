'use client'

/**
 * Manga Volume Shelf — Interactive 3D cover showcase with spine creases,
 * pointer glare tilt, bookmark toggle, reading progress, and quick resume bar.
 */
import { useEffect, useRef, useState } from 'react'
import { playTactileClick } from '../_shared/tactile-click'
import { DEFAULT_MANGA_SHELF_LABELS, type MangaShelfLabels } from './shelf-labels'
import {
  DEFAULT_MANGA_VOLUMES,
  DEFAULT_MANGA_VOLUMES_VI,
  type MangaVolume,
  toggleBookmarkId,
} from './shelf-logic'
import { ShelfVolumeCard } from './shelf-volume-card'

export type { MangaVolume } from './shelf-logic'

export function MangaVolumeShelf({
  volumes,
  tiltStrength = 12,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onOpenVolume,
  onToggleBookmark,
}: {
  volumes?: readonly MangaVolume[]
  tiltStrength?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<MangaShelfLabels>
  onOpenVolume?: (volume: MangaVolume) => void
  onToggleBookmark?: (volumeId: string, saved: boolean) => void
}) {
  const m: MangaShelfLabels = { ...DEFAULT_MANGA_SHELF_LABELS, ...labels }
  const isLight = theme === 'light'
  const isVi = m.readingPrefix !== DEFAULT_MANGA_SHELF_LABELS.readingPrefix
  const list =
    volumes && volumes.length > 0
      ? volumes
      : isVi
        ? DEFAULT_MANGA_VOLUMES_VI
        : DEFAULT_MANGA_VOLUMES

  const [selectedId, setSelectedId] = useState(list[0]?.id ?? '')
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    list.filter((v) => v.bookmarked).map((v) => v.id),
  )
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!autoplayTick || list.length <= 1) return
    setSelectedId((prev) => {
      const currentIdx = list.findIndex((v) => v.id === prev)
      const next = list[(currentIdx + 1) % list.length]
      return next ? next.id : prev
    })
  }, [autoplayTick, list])

  const active = list.find((v) => v.id === selectedId) ?? list[0]
  if (!active) return null

  const handleBookmark = (id: string) => {
    const nextSaved = !savedIds.includes(id)
    setSavedIds((prev) => toggleBookmarkId(prev, id))
    playTactileClick(audioRef, nextSaved ? 'on' : 'off')
    onToggleBookmark?.(id, nextSaved)
  }

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-5'
          : `mx-auto flex w-full max-w-[660px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-[#faf9f5] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading}
          </p>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
              isLight
                ? 'border-black/10 bg-white text-[#52525b]'
                : 'border-white/10 bg-[#181922] text-[#a1a1aa]'
            }`}
          >
            {savedIds.length} {m.savedCountSuffix}
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {list.map((vol) => {
          const isSaved = savedIds.includes(vol.id)
          return (
            <ShelfVolumeCard
              key={vol.id}
              volume={vol}
              selected={vol.id === active.id}
              saved={isSaved}
              tiltStrength={tiltStrength}
              bookmarkLabel={isSaved ? m.bookmarkRemove : m.bookmarkAdd}
              onSelect={() => {
                setSelectedId(vol.id)
                playTactileClick(audioRef, 'on')
              }}
              onToggleBookmark={() => handleBookmark(vol.id)}
            />
          )
        })}
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
          isLight ? 'border-black/10 bg-white' : 'border-white/10 bg-[#181922]'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="truncate text-sm font-bold">
            {active.title} · {active.volumeLabel}
          </p>
          <p className={`truncate text-xs ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
            {m.readingPrefix} {active.chapterLabel} · {active.statusNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTactileClick(audioRef, 'latch')
            onOpenVolume?.(active)
          }}
          className="shrink-0 cursor-pointer rounded-full bg-[#7c3aed] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#6d28d9]"
        >
          {m.continueCta} {active.chapterLabel}
        </button>
      </div>
    </section>
  )
}
