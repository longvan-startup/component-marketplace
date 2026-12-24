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
  audioRunning,
  dark = false,
  labels,
  eqRef,
  onTogglePlay,
  onToggleSound,
}: {
  album: VinylAlbum
  playing: boolean
  soundOn: boolean
  audioRunning: boolean
  dark?: boolean
  labels: {
    pauseNeedle: string
    dropNeedle: string
    soundOn: string
    soundOff: string
    tapAudio: string
  }
  eqRef: RefObject<HTMLDivElement | null>
  onTogglePlay: () => void
  onToggleSound: () => void
}) {
  const needsTap = soundOn && playing && !audioRunning
  const soundLabel = !soundOn ? labels.soundOff : needsTap ? labels.tapAudio : labels.soundOn

  return (
    <div className="w-full min-w-0 max-w-[300px] sm:w-auto sm:min-w-[230px]">
      <div className="flex items-center justify-between gap-2">
        <p
          className={`truncate font-mono text-[10px] uppercase tracking-[0.12em] sm:text-[10.5px] ${
            dark ? 'text-[#848a9c]' : 'text-[#78736a]'
          }`}
        >
          {album.side}
        </p>
        <div ref={eqRef} aria-hidden="true" className="flex h-4 shrink-0 items-end gap-[3px]">
          {EQ_KEYS.map((key) => (
            <span
              key={key}
              className={`block h-1 w-[2.5px] rounded-full ${dark ? 'bg-[#f4f4f6]' : 'bg-[#1c1b19]'}`}
            />
          ))}
        </div>
      </div>
      <h2
        className={`mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl ${
          dark ? 'text-white' : 'text-[#161513]'
        }`}
      >
        {album.name}
      </h2>
      <p
        className={`mt-0.5 truncate text-[12.5px] sm:text-[13px] ${
          dark ? 'text-[#a3a8b8]' : 'text-[#5c5850]'
        }`}
      >
        {album.artist}
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          className={`inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] sm:px-4 ${
            dark
              ? 'bg-[#f4f4f6] text-[#15161c] hover:bg-white'
              : 'bg-[#1c1b19] text-[#f3efe6] hover:bg-[#33312d]'
          }`}
        >
          {playing ? labels.pauseNeedle : labels.dropNeedle}
        </button>
        <button
          type="button"
          data-vinyl-audio=""
          onClick={onToggleSound}
          aria-pressed={soundOn && audioRunning}
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] sm:px-3.5 ${
            soundOn
              ? dark
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/16'
                : 'border-[#1c1b19]/25 bg-[#e7e3da] text-[#1c1b19] hover:bg-[#ded9ce]'
              : dark
                ? 'border-white/12 bg-transparent text-[#848a9c] hover:bg-white/[0.06]'
                : 'border-black/12 bg-transparent text-[#78736a] hover:bg-black/[0.04]'
          }`}
        >
          {needsTap ? (
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#c84b31]" />
          ) : null}
          {soundLabel}
        </button>
      </div>
    </div>
  )
}

export function VinylPlatter({
  groovesRef,
  coreColor,
  playing,
  swapping = false,
  dark = false,
}: {
  groovesRef: RefObject<HTMLDivElement | null>
  coreColor: string
  playing: boolean
  swapping?: boolean
  dark?: boolean
}) {
  return (
    <div
      className={`relative flex size-[156px] shrink-0 items-center justify-center rounded-[20px] border sm:size-[204px] sm:rounded-[22px] ${
        dark
          ? 'border-white/12 bg-linear-to-br from-[#232630] to-[#171922] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_30px_rgba(0,0,0,0.5)]'
          : 'border-black/10 bg-linear-to-br from-[#e7e3da] to-[#d9d4c9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_30px_rgba(28,27,25,0.14)]'
      }`}
    >
      <div
        className={`relative flex size-[120px] items-center justify-center rounded-full bg-[#141414] shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_0_0_2px_#2b2b2b] transition-[transform,opacity] duration-250 ease-out sm:size-[158px] ${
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
          className="relative z-10 grid size-[40px] place-items-center rounded-full shadow-[inset_0_0_0_2px_rgba(0,0,0,0.16)] transition-colors duration-300 sm:size-[52px]"
          style={{ backgroundColor: coreColor }}
        >
          <span className="size-2 rounded-full bg-[#e7e3da] shadow-inner sm:size-2.5" />
        </span>
      </div>
      <div className="absolute right-3 top-3 z-20 size-5 rounded-full bg-linear-to-br from-[#c6c1b7] to-[#9c978d] shadow-md sm:right-4 sm:top-4 sm:size-6">
        <div
          className="absolute left-[9px] top-2.5 h-[82px] w-[2.5px] origin-top rounded-full bg-linear-to-r from-[#b8b4ab] via-[#f4f2ec] to-[#8f8b83] transition-transform duration-500 ease-out sm:left-[11px] sm:top-3 sm:h-[108px] sm:w-[3px]"
          style={{ transform: playing ? 'rotate(22deg)' : 'rotate(-16deg)' }}
        >
          <span className="absolute -bottom-1 -left-1 block h-3.5 w-[9px] rotate-16 rounded-[2px] bg-[#1d1c1a] sm:-bottom-1.5 sm:h-4 sm:w-[11px]" />
        </div>
      </div>
    </div>
  )
}

export function VinylSleeveShelf({
  selected,
  dark = false,
  selectLabel,
  onSelect,
}: {
  selected: number
  dark?: boolean
  selectLabel: (name: string) => string
  onSelect: (index: number) => void
}) {
  return (
    <div
      className={`mx-auto grid max-w-[600px] grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-4 sm:gap-4 sm:pt-5 ${
        dark ? 'border-white/10' : 'border-black/12'
      }`}
    >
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
            className={`group relative cursor-pointer pt-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:pt-5 ${
              dark
                ? 'focus-visible:ring-white focus-visible:ring-offset-[#15161c]'
                : 'focus-visible:ring-[#1c1b19] focus-visible:ring-offset-[#f3efe6]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-4 aspect-square w-[78%] -translate-x-1/2 rounded-full shadow-md transition-transform duration-300 ease-out sm:top-5 ${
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
                isCurrent
                  ? dark
                    ? 'ring-2 ring-white'
                    : 'ring-2 ring-[#1c1b19]'
                  : dark
                    ? 'ring-1 ring-white/12'
                    : 'ring-1 ring-black/10'
              }`}
            >
              <VinylAlbumArt art={album.art} />
            </span>
            <span
              className={`mt-1.5 block truncate text-xs font-bold sm:mt-2 ${
                dark ? 'text-[#f4f4f6]' : 'text-[#1c1b19]'
              }`}
            >
              {album.name}
            </span>
            <span
              className={`block font-mono text-[10px] ${
                dark ? 'text-[#848a9c]' : 'text-[#78736a]'
              }`}
            >
              {album.year}
            </span>
          </button>
        )
      })}
    </div>
  )
}
