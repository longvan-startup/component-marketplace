/**
 * Web Audio API vinyl turntable synthesizer with 4 distinct genre timbres,
 * RPM-coupled pitch/tempo, looping surface crackle, and stylus lift/drop SFX.
 */
import {
  buildCrackleBuffer,
  playVinylRoleNote,
  triggerDropTonearmSfx,
  triggerGenrePerc,
  triggerLiftTonearmSfx,
} from './vinyl-audio-sfx'
import { stepDurationMs, VINYL_TRACKS, type VinylArtId } from './vinyl-audio-tracks'

export interface VinylAudioEngine {
  unlock: () => void
  isRunning: () => boolean
  playDropTonearm: () => void
  playLiftTonearm: () => void
  sync: (opts: { art: VinylArtId; rpm: number; playing: boolean; soundOn: boolean }) => void
  dispose: () => void
}

export function createVinylAudioEngine(opts?: {
  onRunningChange?: (running: boolean) => void
}): VinylAudioEngine {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let filter: BiquadFilterNode | null = null
  let crackleGain: GainNode | null = null
  let crackleSrc: AudioBufferSourceNode | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let stepIdx = 0
  let lastRunning = false
  let state = { art: 'kyoto' as VinylArtId, rpm: 33, playing: false, soundOn: true }

  const notifyRunning = () => {
    const next = ctx?.state === 'running'
    if (next !== lastRunning) {
      lastRunning = next
      opts?.onRunningChange?.(next)
    }
  }

  const stopLoop = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (ctx && crackleGain) crackleGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
  }

  const scheduleNext = () => {
    if (!state.playing || !state.soundOn || document.hidden || !ctx || ctx.state !== 'running') {
      stopLoop()
      return
    }
    const track = VINYL_TRACKS[state.art]
    if (!filter || !master) return
    filter.frequency.setTargetAtTime(track.cutoffHz, ctx.currentTime, 0.06)
    if (crackleGain) {
      crackleGain.gain.setTargetAtTime(track.style === 'koto' ? 0.09 : 0.055, ctx.currentTime, 0.1)
    }
    const stepMs = stepDurationMs(track.bpm, state.rpm)
    const stepSec = stepMs / 1000
    const s16 = stepIdx % 16
    const bar = Math.floor(s16 / 4) % track.chords.length
    const chord = track.chords[bar]
    if (track.compSteps.includes(s16) && chord) {
      for (const note of chord) {
        playVinylRoleNote(ctx, filter, track.style, 'chord', note, state.rpm, stepSec)
      }
    }
    const bass = track.bass[s16]
    if (typeof bass === 'number') {
      playVinylRoleNote(ctx, filter, track.style, 'bass', bass, state.rpm, stepSec)
    }
    const mel = track.melody[s16]
    if (typeof mel === 'number') {
      playVinylRoleNote(ctx, filter, track.style, 'melody', mel, state.rpm, stepSec)
    }
    triggerGenrePerc(ctx, master, track.style, s16)
    stepIdx = (stepIdx + 1) % 64
    timer = setTimeout(scheduleNext, stepMs)
  }

  const onCtxStateChange = () => {
    notifyRunning()
    if (ctx?.state === 'running' && state.playing && state.soundOn && !document.hidden && !timer) {
      scheduleNext()
    }
  }

  const ensureCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      try {
        ctx = new Ctor()
        ctx.addEventListener?.('statechange', onCtxStateChange)
        const comp = ctx.createDynamicsCompressor()
        filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 1600
        master = ctx.createGain()
        master.gain.value = 0.78
        filter.connect(comp)
        comp.connect(master)
        master.connect(ctx.destination)
        const cf = ctx.createBiquadFilter()
        cf.type = 'bandpass'
        cf.frequency.value = 2400
        cf.Q.value = 0.85
        crackleGain = ctx.createGain()
        crackleGain.gain.value = 0
        crackleSrc = ctx.createBufferSource()
        crackleSrc.buffer = buildCrackleBuffer(ctx)
        crackleSrc.loop = true
        crackleSrc.connect(cf)
        cf.connect(crackleGain)
        crackleGain.connect(master)
        crackleSrc.start()
      } catch {
        return null
      }
    }
    notifyRunning()
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          notifyRunning()
          if (state.playing && state.soundOn && !document.hidden && !timer) scheduleNext()
        })
        .catch(() => {})
    }
    return ctx
  }

  return {
    unlock: () => {
      const c = ensureCtx()
      if (c && c.state === 'running' && state.playing && state.soundOn && !timer) scheduleNext()
    },
    isRunning: () => ctx?.state === 'running',
    playDropTonearm: () => {
      const c = ensureCtx()
      if (c && master && state.soundOn) triggerDropTonearmSfx(c, master)
    },
    playLiftTonearm: () => {
      const c = ensureCtx()
      if (c && master && state.soundOn) triggerLiftTonearmSfx(c, master)
    },
    sync: (next) => {
      const trackChanged = next.art !== state.art
      state = next
      if (trackChanged) stepIdx = 0
      if (!state.playing || !state.soundOn || document.hidden) {
        stopLoop()
        return
      }
      if (ctx && ctx.state === 'running' && !timer) scheduleNext()
    },
    dispose: () => {
      stopLoop()
      try {
        ctx?.removeEventListener?.('statechange', onCtxStateChange)
        crackleSrc?.stop()
        void ctx?.close()
      } catch {
        /* ignore close errors */
      }
      ctx = null
      master = null
      filter = null
      crackleGain = null
      crackleSrc = null
      notifyRunning()
    },
  }
}
