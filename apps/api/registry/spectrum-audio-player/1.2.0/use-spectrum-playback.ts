/** Playback state, AnalyserNode metering loop, and peak physics hook. */
import { useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import {
  createSpectrumAudioSession,
  type MediaAudioHandle,
  type SpectrumAudioSession,
} from './spectrum-audio-engine'
import { buildAutoplayCurve, buildRestCurve, normalizeAudioUrl } from './spectrum-logic'
import {
  buildIdleBars,
  type PlaybackInput,
  type PlaybackRefState,
  resolveTrackEnd,
  startSpectrumPlayback,
} from './spectrum-playback-runner'

export function useSpectrumPlayback(input: PlaybackInput) {
  const { list, safeCount, bare, autoplayTick, hideTrackList = false } = input
  const [trackIdx, setTrackIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(() =>
    normalizeAudioUrl(list[0]?.audioUrl) ? 0 : 18,
  )
  const [mediaDuration, setMediaDuration] = useState<number | null>(null)
  const [bars, setBars] = useState<number[]>(() => buildRestCurve(safeCount, bare))
  const [peaks, setPeaks] = useState<number[]>(() =>
    buildRestCurve(safeCount, bare).map((v) => Math.min(0.96, v + 0.06)),
  )

  const safeIdx = trackIdx < list.length ? trackIdx : 0
  const track = list[safeIdx] ?? list[0]
  const trackId = track?.id
  const trackAudioUrl = normalizeAudioUrl(track?.audioUrl)
  const trackKey = `${trackId ?? ''}|${trackAudioUrl ?? ''}`
  const trackBpm = track?.bpm ?? 100
  const trackDurationSec = track?.durationSec ?? 1
  const duration = Math.max(1, mediaDuration ?? trackDurationSec)

  const nextState: PlaybackRefState = {
    track,
    list,
    safeIdx,
    hideTrackList,
    safeCount,
    bars,
    peaks,
    elapsedSec,
    onPlayChange: input.onPlayChange,
    onTrackChange: input.onTrackChange,
  }
  const refs = useRef<PlaybackRefState>(nextState)
  refs.current = nextState
  const sessionRef = useRef<SpectrumAudioSession | null>(null)
  const mediaRef = useRef<MediaAudioHandle | null>(null)
  const clickAudioRef = useRef<AudioContext | null>(null)
  const stepRef = useRef(0)

  const applyIdle = () => {
    const rest = buildIdleBars(refs.current.safeCount)
    setBars(rest)
    setPeaks(rest)
  }

  useEffect(() => {
    if (playing) return
    const rest = buildRestCurve(safeCount, bare)
    setBars(rest)
    setPeaks(rest.map((v) => Math.min(0.96, v + 0.06)))
  }, [bare, playing, safeCount])

  useEffect(() => {
    if (!autoplayTick || playing) return
    const frame = buildAutoplayCurve(safeCount, autoplayTick)
    setBars(frame)
    setPeaks(frame.map((v) => Math.min(0.98, v + 0.06)))
  }, [autoplayTick, playing, safeCount])

  useEffect(() => {
    if (trackKey !== '|') setMediaDuration(null)
  }, [trackKey])

  useEffect(() => {
    if (!playing || !trackId) return
    if (!sessionRef.current) sessionRef.current = createSpectrumAudioSession()

    const stopPlayback = (resetElapsed: boolean) => {
      if (resetElapsed) {
        refs.current.elapsedSec = 0
        setElapsedSec(0)
      }
      setPlaying(false)
      refs.current.onPlayChange?.(false)
      const rest = buildIdleBars(refs.current.safeCount)
      setBars(rest)
      setPeaks(rest)
    }

    const runner = startSpectrumPlayback({
      session: sessionRef.current,
      trackAudioUrl,
      trackBpm,
      trackDurationSec,
      refs,
      getStep: () => stepRef.current,
      setStep: (next) => {
        stepRef.current = next
      },
      onDuration: setMediaDuration,
      onTimeUpdate: (currentSec) => {
        refs.current.elapsedSec = currentSec
        setElapsedSec(currentSec)
      },
      onEnded: () => {
        const outcome = resolveTrackEnd(
          refs.current.list,
          refs.current.safeIdx,
          refs.current.hideTrackList,
        )
        if (outcome.action === 'advance') {
          refs.current.elapsedSec = 0
          setElapsedSec(0)
          setMediaDuration(null)
          setTrackIdx(outcome.nextIdx)
          if (outcome.nextTrack) refs.current.onTrackChange?.(outcome.nextTrack)
          return
        }
        stopPlayback(true)
      },
      onError: () => stopPlayback(false),
      onFrame: (nextBars, nextPeaks) => {
        setBars(nextBars)
        setPeaks(nextPeaks)
      },
    })
    mediaRef.current = runner.mediaHandle
    return () => {
      runner.dispose()
      if (mediaRef.current === runner.mediaHandle) mediaRef.current = null
    }
  }, [playing, trackAudioUrl, trackBpm, trackDurationSec, trackId])

  useEffect(() => {
    return () => {
      mediaRef.current?.dispose()
      mediaRef.current = null
      sessionRef.current?.dispose()
      sessionRef.current = null
    }
  }, [])

  const togglePlay = () => {
    const next = !playing
    setPlaying(next)
    refs.current.onPlayChange?.(next)
    if (!next) applyIdle()
  }

  const selectTrack = (nextIdx: number) => {
    const bounded = (nextIdx + list.length) % list.length
    const nextTrack = list[bounded]
    refs.current.elapsedSec = 0
    setTrackIdx(bounded)
    setElapsedSec(0)
    setMediaDuration(null)
    playTactileClick(clickAudioRef, 'on')
    if (nextTrack) refs.current.onTrackChange?.(nextTrack)
  }

  const seek = (seconds: number) => {
    const clamped = Math.max(0, Math.min(duration, seconds))
    refs.current.elapsedSec = clamped
    setElapsedSec(clamped)
    mediaRef.current?.seek(clamped)
  }

  return {
    track,
    trackIdx: safeIdx,
    playing,
    elapsedSec,
    duration,
    bars,
    peaks,
    togglePlay,
    selectTrack,
    setElapsedSec: seek,
  }
}
