/** Lightweight audio engine with AnalyserNode metering for synth and media URL tracks. */

import type { SpectrumTrack } from './spectrum-logic'
import {
  createMediaBinding,
  type MediaAudioHandle,
  type MediaPlaybackCallbacks,
} from './spectrum-media-binding'

export type { MediaAudioHandle, MediaPlaybackCallbacks } from './spectrum-media-binding'

export interface SpectrumAudioSession {
  analyser: AnalyserNode
  freqBytes: Uint8Array<ArrayBuffer>
  triggerStep: (track: SpectrumTrack, step: number) => void
  attachMedia: (
    audioUrl: string,
    startSec: number,
    callbacks: MediaPlaybackCallbacks,
  ) => MediaAudioHandle | null
  dispose: () => void
}

export function createSpectrumAudioSession(): SpectrumAudioSession | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null

  const ctx = new Ctor()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 128
  analyser.smoothingTimeConstant = 0.72

  const master = ctx.createGain()
  master.gain.value = 0.55
  master.connect(analyser)
  analyser.connect(ctx.destination)

  const freqBytes = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
  let activeMedia: MediaAudioHandle | null = null

  return {
    analyser,
    freqBytes,
    triggerStep(track, step) {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      const now = ctx.currentTime
      const note = track.notes[step % track.notes.length] ?? 220

      // Warm sub-bass pulse on even steps paired with harmonic triad arpeggio
      if (step % 2 === 0) {
        const kick = ctx.createOscillator()
        const kickGain = ctx.createGain()
        kick.type = 'sine'
        kick.frequency.setValueAtTime(118, now)
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.14)
        kickGain.gain.setValueAtTime(0.24, now)
        kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)
        kick.connect(kickGain)
        kickGain.connect(master)
        kick.start(now)
        kick.stop(now + 0.21)
      }

      const chord = [note, note * 1.5, note * 2]
      for (const [idx, freq] of chord.entries()) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = idx === 0 ? 'sawtooth' : 'triangle'
        osc.frequency.setValueAtTime(freq, now)
        const peakGain = idx === 0 ? 0.08 : 0.045
        gain.gain.setValueAtTime(0.0005, now)
        gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
        osc.connect(gain)
        gain.connect(master)
        osc.start(now)
        osc.stop(now + 0.36)
      }
    },
    attachMedia(audioUrl, startSec, callbacks) {
      activeMedia?.dispose()
      activeMedia = createMediaBinding(ctx, analyser, audioUrl, startSec, callbacks)
      return activeMedia
    },
    dispose() {
      activeMedia?.dispose()
      activeMedia = null
      void ctx.close().catch(() => {})
    },
  }
}
