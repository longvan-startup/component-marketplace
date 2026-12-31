/** Coordinates media element playback, synth step scheduling, and metering frames. */
import { createFrameLoop } from '../_shared/frame-loop'
import type { MediaAudioHandle, SpectrumAudioSession } from './spectrum-audio-engine'
import { type SpectrumTrack, sampleFrequencyBins, stepSpectrumPhysics } from './spectrum-logic'

export interface PlaybackInput {
  list: readonly SpectrumTrack[]
  safeCount: number
  bare: boolean
  autoplayTick?: number
  hideTrackList?: boolean
  onPlayChange?: (playing: boolean) => void
  onTrackChange?: (track: SpectrumTrack) => void
}

export interface PlaybackRefState {
  track: SpectrumTrack | undefined
  list: readonly SpectrumTrack[]
  safeIdx: number
  hideTrackList: boolean
  safeCount: number
  bars: readonly number[]
  peaks: readonly number[]
  elapsedSec: number
  onPlayChange?: (playing: boolean) => void
  onTrackChange?: (track: SpectrumTrack) => void
}

export function buildIdleBars(count: number): number[] {
  return Array.from({ length: count }, (_, i) => 0.09 + (i % 3) * 0.025)
}

export interface PlaybackRunnerOptions {
  session: SpectrumAudioSession | null
  trackAudioUrl: string | undefined
  trackBpm: number
  trackDurationSec: number
  refs: { current: PlaybackRefState }
  getStep: () => number
  setStep: (next: number) => void
  onDuration: (durationSec: number) => void
  onTimeUpdate: (currentSec: number) => void
  onEnded: () => void
  onError: () => void
  onFrame: (nextBars: number[], nextPeaks: number[]) => void
}

export interface PlaybackRunnerHandle {
  mediaHandle: MediaAudioHandle | null
  dispose: () => void
}

export function startSpectrumPlayback(opts: PlaybackRunnerOptions): PlaybackRunnerHandle {
  const { session, trackAudioUrl, trackBpm, trackDurationSec, refs } = opts
  let beatTimer: ReturnType<typeof setInterval> | null = null
  let clockTimer: ReturnType<typeof setInterval> | null = null
  let mediaHandle: MediaAudioHandle | null = null

  if (trackAudioUrl && session) {
    mediaHandle = session.attachMedia(trackAudioUrl, refs.current.elapsedSec, {
      onDuration: opts.onDuration,
      onTimeUpdate: opts.onTimeUpdate,
      onEnded: opts.onEnded,
      onError: opts.onError,
    })
  } else {
    const beatMs = Math.max(220, Math.round((60_000 / trackBpm) * 0.5))
    const trigger = () => {
      const current = refs.current.track
      if (!current || !session) return
      const step = opts.getStep()
      opts.setStep(step + 1)
      session.triggerStep(current, step)
    }
    trigger()
    beatTimer = setInterval(trigger, beatMs)
    clockTimer = setInterval(() => {
      const next = (refs.current.elapsedSec + 1) % Math.max(1, trackDurationSec)
      opts.onTimeUpdate(next)
    }, 1000)
  }

  const loop = createFrameLoop((dt) => {
    const count = refs.current.safeCount
    let targets: number[]
    if (session) {
      session.analyser.getByteFrequencyData(session.freqBytes)
      targets = sampleFrequencyBins(session.freqBytes, count)
    } else {
      targets = Array.from({ length: count }, () => 0.12)
    }
    const { nextBars, nextPeaks } = stepSpectrumPhysics(
      targets,
      refs.current.bars,
      refs.current.peaks,
      dt,
    )
    opts.onFrame(nextBars, nextPeaks)
  })
  loop.wake()

  return {
    mediaHandle,
    dispose() {
      if (beatTimer) clearInterval(beatTimer)
      if (clockTimer) clearInterval(clockTimer)
      mediaHandle?.dispose()
      loop.sleep()
    },
  }
}

export function resolveTrackEnd(
  list: readonly SpectrumTrack[],
  safeIdx: number,
  hideTrackList: boolean,
):
  | { action: 'advance'; nextIdx: number; nextTrack: SpectrumTrack | undefined }
  | { action: 'stop' } {
  if (!hideTrackList && list.length > 1) {
    const nextIdx = (safeIdx + 1) % list.length
    return { action: 'advance', nextIdx, nextTrack: list[nextIdx] }
  }
  return { action: 'stop' }
}
