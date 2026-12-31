'use client'

/** Frameless satin-aluminum turntable platter, minimalist audiophile controls, and 4-sleeve shelf. */
import type { CSSProperties, RefObject } from 'react'
import { VinylAlbumArt } from './vinyl-sleeve-art'
import type { VinylAlbum } from './vinyl-sleeve-data'

const EQ_KEYS = ['e0', 'e1', 'e2', 'e3'] as const

export function VinylDeckInfo({
  album,
  playing,
  soundOn,
  audioRunning,
  labels,
  eqRef,
  onTogglePlay,
  onToggleSound,
}: {
  album: VinylAlbum
  playing: boolean
  soundOn: boolean
  audioRunning: boolean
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
  const audioAria = !soundOn ? labels.soundOff : needsTap ? labels.tapAudio : labels.soundOn

  return (
    <div className="vs-info">
      <div className="flex items-center">
        <h2 className="vs-title truncate">{album.name}</h2>
        <div ref={eqRef} aria-hidden="true" className="vs-eq shrink-0">
          {EQ_KEYS.map((key) => (
            <span key={key} className="vs-eq-bar" />
          ))}
        </div>
      </div>
      <p className="vs-artist truncate">{album.artist}</p>
      <p className="vs-meta-line">
        {album.rpmLabel ? `${album.year}  ${album.rpmLabel}` : album.year}
      </p>
      <div className="vs-controls">
        <button type="button" onClick={onTogglePlay} className="vs-play-btn">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {playing ? (
              <>
                <rect x="3" y="2.5" width="3.5" height="11" rx="0.8" />
                <rect x="9.5" y="2.5" width="3.5" height="11" rx="0.8" />
              </>
            ) : (
              <path d="M4 2.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1l-8.4-5.4A.6.6 0 0 0 4 2.6Z" />
            )}
          </svg>
          <span>{playing ? labels.pauseNeedle : labels.dropNeedle}</span>
        </button>
        <button
          type="button"
          data-vinyl-audio=""
          data-active={soundOn ? 'true' : 'false'}
          aria-pressed={soundOn && audioRunning}
          aria-label={audioAria}
          title={audioAria}
          onClick={onToggleSound}
          className="vs-audio-btn"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            {soundOn ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
              </>
            ) : (
              <>
                <path d="m16 9 5 6" />
                <path d="m21 9-5 6" />
              </>
            )}
          </svg>
          {needsTap ? <span aria-hidden="true" className="vs-audio-dot" /> : null}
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
}: {
  groovesRef: RefObject<HTMLDivElement | null>
  coreColor: string
  playing: boolean
  swapping?: boolean
}) {
  return (
    <div className="vs-platter-wrap">
      <div className="vs-platter-ring">
        <div className="vs-record" data-swapping={swapping ? 'true' : 'false'}>
          <div ref={groovesRef} className="vs-grooves" />
          <span className="vs-label" style={{ backgroundColor: coreColor }}>
            <span className="vs-spindle" />
          </span>
        </div>
      </div>
      <div className="vs-pivot" aria-hidden="true">
        <div className="vs-arm" style={{ transform: playing ? 'rotate(23deg)' : 'rotate(-14deg)' }}>
          <span className="vs-headshell" />
        </div>
      </div>
    </div>
  )
}

export function VinylSleeveShelf({
  albums,
  selected,
  selectLabel,
  onSelect,
}: {
  albums: readonly VinylAlbum[]
  selected: number
  selectLabel: (name: string) => string
  onSelect: (index: number) => void
}) {
  return (
    <div className="vs-shelf">
      {albums.map((album, idx) => {
        const isCurrent = idx === selected
        return (
          <button
            key={album.id}
            type="button"
            data-vinyl-sleeve=""
            aria-label={selectLabel(album.name)}
            aria-pressed={isCurrent}
            onClick={() => onSelect(idx)}
            className="vs-sleeve-btn"
          >
            <span
              aria-hidden="true"
              className="vs-disc-peek"
              style={{ '--vs-core': album.coreColor } as CSSProperties}
            />
            <span className="vs-cover-frame">
              <VinylAlbumArt album={album} />
            </span>
            <span className="vs-album-name">{album.name}</span>
            <span className="vs-album-year">{album.year}</span>
          </button>
        )
      })}
    </div>
  )
}
