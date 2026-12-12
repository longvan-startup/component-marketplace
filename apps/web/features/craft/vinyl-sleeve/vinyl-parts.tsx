'use client'

/** Brushed-aluminum turntable platter + pivoting tonearm and 4-sleeve Bauhaus shelf. */
import type { RefObject } from 'react'
import { VinylAlbumArt } from './vinyl-sleeve-art'
import { VINYL_ALBUMS, type VinylAlbum } from './vinyl-sleeve-data'

const EQ_KEYS = ['e0', 'e1', 'e2', 'e3', 'e4'] as const

export function VinylDeckInfo({
  album,
  playing,
  soundOn,
  labels,
  eqRef,
  onTogglePlay,
  onToggleSound,
}: {
  album: VinylAlbum
  playing: boolean
  soundOn: boolean
  labels: { pauseNeedle: string; dropNeedle: string; soundOn: string; soundOff: string }
  eqRef: RefObject<HTMLDivElement | null>
  onTogglePlay: () => void
  onToggleSound: () => void
}) {
  return (
    <div className="min-w-[210px] max-w-[290px]">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#78736a]">
        {album.side}
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#161513]">{album.name}</h2>
      <p className="mt-0.5 text-[13px] text-[#5c5850]">{album.artist}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex h-9 cursor-pointer items-center rounded-full bg-[#1c1b19] px-4 text-xs font-semibold text-[#f3efe6] transition-[background-color,transform] duration-150 hover:bg-[#33312d] active:scale-[0.97]"
        >
          {playing ? labels.pauseNeedle : labels.dropNeedle}
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          className={`inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] ${
            soundOn
              ? 'border-[#1c1b19]/25 bg-[#e7e3da] text-[#1c1b19] hover:bg-[#ded9ce]'
              : 'border-black/12 bg-transparent text-[#78736a] hover:bg-black/[0.04]'
          }`}
        >
          {soundOn ? labels.soundOn : labels.soundOff}
        </button>
        <div ref={eqRef} aria-hidden="true" className="flex h-4 items-end gap-[3px] pl-1">
          {EQ_KEYS.map((key) => (
            <span key={key} className="block h-1 w-[2.5px] rounded-full bg-[#1c1b19]" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function VinylPlatter({
  groovesRef,
  coreColor,
  playing,
  swapping = false,
}: {
  groovesRef: RefObject<HTMLDivElement | null>
  coreColor: string
  playing: boolean
  swapping?: boolean
}) {
  return (
    <div className="relative flex size-[204px] items-center justify-center rounded-[22px] border border-black/10 bg-linear-to-br from-[#e7e3da] to-[#d9d4c9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_30px_rgba(28,27,25,0.14)]">
      <div
        className={`relative flex size-[158px] items-center justify-center rounded-full bg-[#141414] shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_0_0_2px_#2b2b2b] transition-[transform,opacity] duration-250 ease-out ${
          swapping ? 'scale-[0.93] opacity-75' : 'scale-100 opacity-100'
        }`}
      >
        <div
          ref={groovesRef}
          className="absolute inset-1 rounded-full will-change-transform"
          style={{
            background:
              'repeating-radial-gradient(circle at center, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px), conic-gradient(from 20deg, rgba(255,255,255,0.14) 0deg, transparent 42deg, transparent 160deg, rgba(255,255,255,0.12) 195deg, transparent 245deg)',
          }}
        />
        <span
          className="relative z-10 grid size-[52px] place-items-center rounded-full shadow-[inset_0_0_0_2px_rgba(0,0,0,0.16)] transition-colors duration-300"
          style={{ backgroundColor: coreColor }}
        >
          <span className="size-2.5 rounded-full bg-[#e7e3da] shadow-inner" />
        </span>
      </div>
      <div className="absolute right-4 top-4 z-20 size-6 rounded-full bg-linear-to-br from-[#c6c1b7] to-[#9c978d] shadow-md">
        <div
          className="absolute left-[11px] top-3 h-[108px] w-[3px] origin-top rounded-full bg-linear-to-r from-[#b8b4ab] via-[#f4f2ec] to-[#8f8b83] transition-transform duration-500 ease-out"
          style={{ transform: playing ? 'rotate(22deg)' : 'rotate(-16deg)' }}
        >
          <span className="absolute -bottom-1.5 -left-1 block h-4 w-[11px] rotate-16 rounded-[2px] bg-[#1d1c1a]" />
        </div>
      </div>
    </div>
  )
}

export function VinylSleeveShelf({
  selected,
  selectLabel,
  onSelect,
}: {
  selected: number
  selectLabel: (name: string) => string
  onSelect: (index: number) => void
}) {
  return (
    <div className="mx-auto grid max-w-[600px] grid-cols-2 gap-4 border-t border-black/12 pt-5 sm:grid-cols-4">
      {VINYL_ALBUMS.map((album, idx) => {
        const isCurrent = idx === selected
        return (
          <button
            key={album.id}
            type="button"
            data-vinyl-sleeve=""
            aria-label={selectLabel(album.name)}
            aria-pressed={isCurrent}
            onClick={() => onSelect(idx)}
            className="group relative cursor-pointer pt-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b19] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3efe6]"
          >
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-5 aspect-square w-[78%] -translate-x-1/2 rounded-full shadow-md transition-transform duration-300 ease-out ${
                isCurrent
                  ? 'translate-y-[var(--sleeve-lift)]'
                  : 'translate-y-0 group-hover:translate-y-[var(--sleeve-lift)]'
              }`}
              style={{
                background: `radial-gradient(circle at center, ${album.coreColor} 0 26%, #171717 27% 100%)`,
              }}
            />
            <span
              className={`relative z-10 block aspect-square w-full overflow-hidden rounded-md shadow-[0_8px_18px_rgba(28,27,25,0.16)] transition-transform duration-200 group-active:scale-[0.97] ${
                isCurrent ? 'ring-2 ring-[#1c1b19]' : 'ring-1 ring-black/10'
              }`}
            >
              <VinylAlbumArt art={album.art} />
            </span>
            <span className="mt-2 block truncate text-xs font-bold text-[#1c1b19]">
              {album.name}
            </span>
            <span className="block font-mono text-[10px] text-[#78736a]">{album.year}</span>
          </button>
        )
      })}
    </div>
  )
}
