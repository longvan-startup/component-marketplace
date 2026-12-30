'use client'

/**
 * Manga Volume Shelf — Bookstore-grade 3D tankobon display shelf with illustrated
 * covers, physical spine grooves, saved-title filter tabs, and resume footer.
 */
import { useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { DEFAULT_MANGA_SHELF_LABELS, type MangaShelfLabels } from './shelf-labels'
import {
  DEFAULT_MANGA_VOLUMES,
  DEFAULT_MANGA_VOLUMES_VI,
  type MangaVolume,
  toggleBookmarkId,
} from './shelf-logic'
import { ShelfVolumeCard } from './shelf-volume-card'
import './manga-volume-shelf.css'

export type { MangaShelfLabels } from './shelf-labels'
export type { MangaVolume } from './shelf-logic'
export { ShelfVolumeCard } from './shelf-volume-card'

export function MangaVolumeShelf({
  volumes,
  tiltStrength = 12,
  autoplayTick,
  theme = 'light',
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
  const isVi = m.readingPrefix !== DEFAULT_MANGA_SHELF_LABELS.readingPrefix
  const list =
    volumes && volumes.length > 0
      ? volumes
      : isVi
        ? DEFAULT_MANGA_VOLUMES_VI
        : DEFAULT_MANGA_VOLUMES

  const [selectedId, setSelectedId] = useState(list[0]?.id ?? '')
  const [filterMode, setFilterMode] = useState<'all' | 'saved'>('all')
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

  const visibleList = filterMode === 'saved' ? list.filter((v) => savedIds.includes(v.id)) : list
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
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      className="mvs-root mvs-sheet flex min-w-0 select-none flex-col gap-5"
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold tracking-tight">{m.heading}</h2>
          <div role="tablist" aria-label={m.heading} className="mvs-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'all'}
              data-active={filterMode === 'all' ? 'true' : 'false'}
              onClick={() => setFilterMode('all')}
              className="mvs-tab"
            >
              {m.filterAll}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'saved'}
              data-active={filterMode === 'saved' ? 'true' : 'false'}
              onClick={() => setFilterMode('saved')}
              className="mvs-tab"
            >
              {m.filterSaved} ({savedIds.length})
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2.5">
        {visibleList.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {visibleList.map((vol) => {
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
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--mvs-border)] py-10 text-center text-sm text-[var(--mvs-muted)]">
            {m.emptySaved}
          </div>
        )}
        <div aria-hidden="true" className="mvs-ledge" />
      </div>

      <div className="mvs-footer flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="truncate text-sm font-bold">
            {active.title}{' '}
            <span className="font-normal text-[var(--mvs-muted)]">{active.volumeLabel}</span>
          </p>
          <p className="truncate text-xs text-[var(--mvs-muted)]">
            {m.readingPrefix} {active.chapterLabel} · {active.statusNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTactileClick(audioRef, 'latch')
            onOpenVolume?.(active)
          }}
          className="mvs-cta shrink-0"
        >
          {m.continueCta} {active.chapterLabel}
        </button>
      </div>
    </section>
  )
}
