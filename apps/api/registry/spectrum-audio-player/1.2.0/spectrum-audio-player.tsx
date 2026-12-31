'use client'

/**
 * Audio Spectrum Player — brushed titanium desktop Hi-Fi deck featuring a
 * 24-band phosphor spectrum analyzer with gravity-falling peak-hold caps.
 */
import type { CSSProperties } from 'react'
import { DEFAULT_SPECTRUM_LABELS, type SpectrumPlayerLabels } from './spectrum-labels'
import { DEFAULT_SPECTRUM_TRACKS, formatTrackTime, type SpectrumTrack } from './spectrum-logic'
import { NextIcon, PauseIcon, PlayIcon, PrevIcon, SpectrumMeter } from './spectrum-meter'
import { useSpectrumPlayback } from './use-spectrum-playback'
import './spectrum-audio-player.css'
import './spectrum-meter.css'
import './spectrum-controls.css'
import './spectrum-transport.css'
import './spectrum-timeline.css'

export type { SpectrumTrack } from './spectrum-logic'
export type SpectrumPalette = 'amber' | 'emerald' | 'sunset' | 'violet'

const VALID_PALETTES: readonly SpectrumPalette[] = ['amber', 'emerald', 'sunset', 'violet']

export function AudioSpectrumPlayer({
  tracks = DEFAULT_SPECTRUM_TRACKS,
  barCount = 24,
  palette = 'amber',
  autoplayTick,
  theme = 'dark',
  bare = false,
  hideTrackList = false,
  labels,
  onPlayChange,
  onTrackChange,
}: {
  tracks?: readonly SpectrumTrack[]
  barCount?: number
  palette?: SpectrumPalette
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  hideTrackList?: boolean
  labels?: Partial<SpectrumPlayerLabels>
  onPlayChange?: (playing: boolean) => void
  onTrackChange?: (track: SpectrumTrack) => void
}) {
  const m: SpectrumPlayerLabels = { ...DEFAULT_SPECTRUM_LABELS, ...labels }
  const safeCount = Math.max(12, Math.min(32, Math.round(barCount)))
  const list = tracks.length > 0 ? tracks : DEFAULT_SPECTRUM_TRACKS
  const safePalette: SpectrumPalette = VALID_PALETTES.includes(palette) ? palette : 'amber'

  const {
    track,
    trackIdx,
    playing,
    elapsedSec,
    duration,
    bars,
    peaks,
    togglePlay,
    selectTrack,
    setElapsedSec,
  } = useSpectrumPlayback({
    list,
    safeCount,
    bare,
    autoplayTick,
    hideTrackList,
    onPlayChange,
    onTrackChange,
  })

  if (!track) return null

  const progressPct = Math.min(100, Math.round((elapsedSec / duration) * 1000) / 10)
  const scrubStyle = { '--sap-progress': `${progressPct}%` } as CSSProperties

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-palette={safePalette}
      data-bare={bare ? 'true' : 'false'}
      className="sap-deck"
    >
      <SpectrumMeter bars={bars} peaks={peaks} />

      {!bare ? <div className="sap-seam" aria-hidden="true" /> : null}

      <div className="sap-console">
        <div className="sap-meta">
          <span
            className="sap-led"
            data-playing={playing ? 'true' : 'false'}
            role="img"
            aria-label={playing ? m.liveBadge : m.idleBadge}
          />
          <div className="sap-track-copy">
            <p className="sap-title">{track.title}</p>
            <div className="sap-subrow">
              <p className="sap-artist">{track.artist}</p>
              {!hideTrackList && list.length > 1 ? (
                <fieldset className="sap-pips" aria-label="Track selection">
                  {list.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className="sap-pip-btn"
                      aria-label={item.title}
                      aria-current={idx === trackIdx ? 'true' : undefined}
                      onClick={() => selectTrack(idx)}
                    >
                      <span className="sap-pip-mark" />
                    </button>
                  ))}
                </fieldset>
              ) : null}
            </div>
          </div>
        </div>

        <div className="sap-transport">
          {!hideTrackList ? (
            <button
              type="button"
              className="sap-step-btn"
              aria-label={m.prevTrack}
              onClick={() => selectTrack(trackIdx - 1)}
            >
              <PrevIcon />
            </button>
          ) : null}

          <button
            type="button"
            className="sap-play-btn"
            aria-pressed={playing}
            aria-label={playing ? m.pause : m.play}
            onClick={togglePlay}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>

          {!hideTrackList ? (
            <button
              type="button"
              className="sap-step-btn"
              aria-label={m.nextTrack}
              onClick={() => selectTrack(trackIdx + 1)}
            >
              <NextIcon />
            </button>
          ) : null}
        </div>
      </div>

      <div className="sap-timeline">
        <span className="sap-time">{formatTrackTime(elapsedSec)}</span>
        <input
          type="range"
          min={0}
          max={duration}
          value={Math.min(elapsedSec, duration)}
          aria-label="Playback position"
          className="sap-scrubber"
          style={scrubStyle}
          onChange={(event) => setElapsedSec(Number(event.target.value))}
        />
        <span className="sap-time sap-time-end">{formatTrackTime(duration)}</span>
      </div>
    </section>
  )
}
