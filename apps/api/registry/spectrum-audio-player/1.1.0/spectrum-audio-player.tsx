'use client'

/**
 * Audio Spectrum Player — Music player featuring 24 real-time bouncing vertical
 * volume columns driven by a live Web Audio AnalyserNode FFT with gravity peak caps.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { createSpectrumAudioSession, type SpectrumAudioSession } from './spectrum-audio-engine'
import { DEFAULT_SPECTRUM_LABELS, type SpectrumPlayerLabels } from './spectrum-labels'
import {
  DEFAULT_SPECTRUM_TRACKS,
  formatTrackTime,
  type SpectrumTrack,
  sampleFrequencyBins,
  stepSpectrumPhysics,
} from './spectrum-logic'

export type { SpectrumTrack } from './spectrum-logic'
export type SpectrumPalette = 'violet' | 'emerald' | 'sunset'

const BAR_SLOTS = Array.from({ length: 36 }, (_, n) => `eq-col-${n}`)

const BAR_GRADIENTS: Record<
  SpectrumPalette,
  { bar: string; cap: string; btn: string; progress: string }
> = {
  violet: {
    bar: 'from-[#c4b5fd] via-[#8b5cf6] to-[#5b21b6]',
    cap: 'bg-white',
    btn: 'bg-[#7c3aed] hover:bg-[#6d28d9] shadow-[0_8px_22px_rgba(124,58,237,0.4)]',
    progress: 'bg-[#7c3aed]',
  },
  emerald: {
    bar: 'from-[#6ee7b7] via-[#10b981] to-[#047857]',
    cap: 'bg-[#d1fae5]',
    btn: 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_8px_22px_rgba(16,185,129,0.4)]',
    progress: 'bg-emerald-500',
  },
  sunset: {
    bar: 'from-[#fde047] via-[#f97316] to-[#e11d48]',
    cap: 'bg-[#fef9c3]',
    btn: 'bg-orange-600 hover:bg-orange-500 shadow-[0_8px_22px_rgba(234,88,12,0.4)]',
    progress: 'bg-orange-500',
  },
}

function restSpectrumBars(count: number, expressive: boolean): number[] {
  return Array.from({ length: count }, (_, i) =>
    expressive ? 0.16 + Math.abs(Math.sin(i * 0.52 + 0.6)) * 0.38 : 0.1,
  )
}

export function AudioSpectrumPlayer({
  tracks = DEFAULT_SPECTRUM_TRACKS,
  barCount = 24,
  palette = 'violet',
  autoplayTick,
  theme = 'dark',
  bare = false,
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
  labels?: Partial<SpectrumPlayerLabels>
  onPlayChange?: (playing: boolean) => void
  onTrackChange?: (track: SpectrumTrack) => void
}) {
  const m: SpectrumPlayerLabels = { ...DEFAULT_SPECTRUM_LABELS, ...labels }
  const isLight = theme === 'light'
  const safeCount = Math.max(12, Math.min(32, Math.round(barCount)))
  const list = tracks.length > 0 ? tracks : DEFAULT_SPECTRUM_TRACKS
  const tone = BAR_GRADIENTS[palette] ?? BAR_GRADIENTS.violet

  const [trackIdx, setTrackIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(18)
  const [bars, setBars] = useState<number[]>(() => restSpectrumBars(safeCount, bare))
  const [peaks, setPeaks] = useState<number[]>(() =>
    restSpectrumBars(safeCount, bare).map((v) => Math.min(1, v + (bare ? 0.05 : 0))),
  )

  const track = list[trackIdx] ?? list[0]
  const barsRef = useRef(bars)
  const peaksRef = useRef(peaks)
  const sessionRef = useRef<SpectrumAudioSession | null>(null)
  const clickAudioRef = useRef<AudioContext | null>(null)
  const stepRef = useRef(0)

  barsRef.current = bars
  peaksRef.current = peaks

  useEffect(() => {
    const rest = restSpectrumBars(safeCount, bare)
    setBars(rest)
    setPeaks(rest.map((v) => Math.min(1, v + (bare ? 0.05 : 0))))
  }, [bare, safeCount])

  useEffect(() => {
    if (!autoplayTick || playing) return
    const synthetic = Array.from({ length: safeCount }, (_, i) => {
      const wave = Math.abs(Math.sin(autoplayTick * 1.3 + i * 0.42)) * 0.72 + 0.14
      return Math.min(0.96, wave)
    })
    setBars(synthetic)
    setPeaks(synthetic.map((v) => Math.min(1, v + 0.06)))
  }, [autoplayTick, playing, safeCount])

  useEffect(() => {
    if (!playing || !track) return
    if (!sessionRef.current) {
      sessionRef.current = createSpectrumAudioSession()
    }
    const session = sessionRef.current
    const beatMs = Math.max(220, Math.round((60_000 / track.bpm) * 0.5))
    session?.triggerStep(track, stepRef.current++)

    const beatTimer = setInterval(() => {
      session?.triggerStep(track, stepRef.current++)
    }, beatMs)

    const clockTimer = setInterval(() => {
      setElapsedSec((prev) => (prev + 1) % track.durationSec)
    }, 1000)

    const loop = createFrameLoop((dt) => {
      let targets: number[]
      if (session) {
        session.analyser.getByteFrequencyData(session.freqBytes)
        targets = sampleFrequencyBins(session.freqBytes, safeCount)
      } else {
        targets = Array.from({ length: safeCount }, () => 0.12)
      }
      const { nextBars, nextPeaks } = stepSpectrumPhysics(
        targets,
        barsRef.current,
        peaksRef.current,
        dt,
      )
      setBars(nextBars)
      setPeaks(nextPeaks)
    })
    loop.wake()

    return () => {
      clearInterval(beatTimer)
      clearInterval(clockTimer)
      loop.sleep()
    }
  }, [playing, safeCount, track])

  useEffect(() => {
    return () => {
      sessionRef.current?.dispose()
      sessionRef.current = null
    }
  }, [])

  if (!track) return null

  const togglePlay = () => {
    const next = !playing
    setPlaying(next)
    onPlayChange?.(next)
    if (!next) {
      const idle = Array.from({ length: safeCount }, (_, i) => 0.09 + (i % 3) * 0.02)
      setBars(idle)
      setPeaks(idle)
    }
  }

  const switchTrack = (delta: number) => {
    const nextIdx = (trackIdx + delta + list.length) % list.length
    const nextTrack = list[nextIdx]
    setTrackIdx(nextIdx)
    setElapsedSec(0)
    playTactileClick(clickAudioRef, 'on')
    if (nextTrack) onTrackChange?.(nextTrack)
  }

  const progressPct = Math.round((elapsedSec / Math.max(1, track.durationSec)) * 100)

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-5'
          : `mx-auto flex w-full max-w-[580px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading} · {track.bpm} BPM
          </p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
              playing
                ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-500'
                : isLight
                  ? 'border-black/10 bg-black/[0.04] text-[#71717a]'
                  : 'border-white/12 bg-white/[0.04] text-[#8b90a0]'
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${playing ? 'bg-emerald-500' : 'bg-zinc-500'}`}
            />
            {playing ? m.liveBadge : m.idleBadge}
          </span>
        </div>
      ) : null}

      {/* Real-time vertical FFT equalizer columns with floating peak-hold caps */}
      <div
        className={`relative flex items-end gap-1 overflow-hidden rounded-2xl border px-3 pb-3 pt-4 ${
          bare ? 'h-[176px]' : 'h-[132px]'
        } ${isLight ? 'border-black/10 bg-[#f4f4f7]' : 'border-white/10 bg-[#0b0c11]'}`}
      >
        {bars.map((height, idx) => {
          const peak = peaks[idx] ?? height
          return (
            <div key={BAR_SLOTS[idx]} className="relative flex h-full flex-1 items-end">
              <span
                style={{ bottom: `${Math.round(peak * 94)}%` }}
                className={`absolute inset-x-0 h-[3px] rounded-full opacity-90 ${tone.cap}`}
              />
              <span
                style={{ height: `${Math.round(height * 94)}%` }}
                className={`w-full rounded-t-[4px] bg-linear-to-t ${tone.bar}`}
              />
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold tracking-tight">{track.title}</p>
          <p className={`truncate text-xs ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
            {track.artist}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={m.prevTrack}
            onClick={() => switchTrack(-1)}
            className={`grid size-9 cursor-pointer place-items-center rounded-full border transition-colors ${
              isLight
                ? 'border-black/12 bg-[#f4f4f6] text-[#18181b] hover:bg-[#eaeaef]'
                : 'border-white/14 bg-[#181922] text-white hover:bg-[#232532]'
            }`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
              <path d="M3 3.5h1.8v9H3v-9Zm3.2 4.5 6.8-4.3v8.6L6.2 8Z" />
            </svg>
          </button>

          <button
            type="button"
            aria-pressed={playing}
            aria-label={playing ? m.pause : m.play}
            onClick={togglePlay}
            className={`grid size-11 cursor-pointer place-items-center rounded-full text-white transition-transform active:scale-95 ${tone.btn}`}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
                <rect x="3.5" y="3" width="3.2" height="10" rx="1" />
                <rect x="9.3" y="3" width="3.2" height="10" rx="1" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                className="size-4 translate-x-0.5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M4 3.2 13 8l-9 4.8V3.2Z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            aria-label={m.nextTrack}
            onClick={() => switchTrack(1)}
            className={`grid size-9 cursor-pointer place-items-center rounded-full border transition-colors ${
              isLight
                ? 'border-black/12 bg-[#f4f4f6] text-[#18181b] hover:bg-[#eaeaef]'
                : 'border-white/14 bg-[#181922] text-white hover:bg-[#232532]'
            }`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
              <path d="M11.2 3.5H13v9h-1.8v-9ZM3 3.7 9.8 8 3 12.3V3.7Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <div
          className={`h-1.5 w-full overflow-hidden rounded-full ${
            isLight ? 'bg-black/10' : 'bg-white/10'
          }`}
        >
          <div
            style={{ width: `${progressPct}%` }}
            className={`h-full rounded-full transition-[width] duration-300 ${tone.progress}`}
          />
        </div>
        <div className="flex justify-between font-mono text-[10.5px] opacity-70 tabular-nums">
          <span>{formatTrackTime(elapsedSec)}</span>
          <span>{formatTrackTime(track.durationSec)}</span>
        </div>
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
