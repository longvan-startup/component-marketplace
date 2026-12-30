/** Full-spectrum 5-band Web Audio drum+synth groove wired through live BiquadFilterNodes & AnalyserNode. */

import { EQ_BANDS } from './eq-logic'

export interface EqAudioEngine {
  updateBands: (gains: readonly number[], qFactor: number) => void
  readBandLevels: () => number[]
  start: () => void
  stop: () => void
  dispose: () => void
}

const BASS_NOTES = [65.41, 65.41, 82.41, 73.42, 65.41, 98.0, 82.41, 73.42] as const
const CHORD_ROOTS = [261.63, 329.63, 392.0, 493.88] as const

export function createEqAudioEngine(
  initialGains: readonly number[],
  initialQ: number,
): EqAudioEngine | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null

  const ctx = new Ctor()

  // Pre-build a 0.25s white noise buffer for snare (4kHz) and hi-hat (16kHz) energy.
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const inputBus = ctx.createGain()
  inputBus.gain.value = 0.85

  const filters = EQ_BANDS.map((band, i) => {
    const f = ctx.createBiquadFilter()
    f.type = band.type
    f.frequency.value = band.frequency
    f.Q.value = initialQ
    f.gain.value = (initialGains[i] ?? 0) * 1.35
    return f
  })

  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.68

  const master = ctx.createGain()
  master.gain.value = 0.72

  const first = filters[0]
  const last = filters[filters.length - 1]
  if (first && last) {
    inputBus.connect(first)
    for (let i = 0; i < filters.length - 1; i++) {
      const a = filters[i]
      const b = filters[i + 1]
      if (a && b) a.connect(b)
    }
    last.connect(analyser)
    analyser.connect(master)
    master.connect(ctx.destination)
  }

  const freqBytes = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
  let timer: ReturnType<typeof setInterval> | null = null
  let step = 0

  const fireStep = () => {
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const now = ctx.currentTime

    // 1. Sub kick (60Hz band) on steps 0, 2, 4, 6
    if (step % 2 === 0) {
      const kick = ctx.createOscillator()
      const kg = ctx.createGain()
      kick.type = 'sine'
      kick.frequency.setValueAtTime(115, now)
      kick.frequency.exponentialRampToValueAtTime(48, now + 0.16)
      kg.gain.setValueAtTime(0.42, now)
      kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      kick.connect(kg)
      kg.connect(inputBus)
      kick.start(now)
      kick.stop(now + 0.24)
    }

    // 2. Warm sawtooth bass (250Hz band)
    const bassFreq = BASS_NOTES[step % BASS_NOTES.length] ?? 65.41
    const bass = ctx.createOscillator()
    const bg = ctx.createGain()
    bass.type = 'sawtooth'
    bass.frequency.setValueAtTime(bassFreq * 2, now)
    bg.gain.setValueAtTime(0.14, now)
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)
    bass.connect(bg)
    bg.connect(inputBus)
    bass.start(now)
    bass.stop(now + 0.22)

    // 3. Mid-range synth chord stab (1kHz band)
    if (step % 2 === 0) {
      for (const root of CHORD_ROOTS) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(root * 2, now)
        g.gain.setValueAtTime(0.045, now)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
        osc.connect(g)
        g.connect(inputBus)
        osc.start(now)
        osc.stop(now + 0.26)
      }
    }

    // 4. Crisp snare snap (4kHz band) on off-beats
    if (step % 4 === 2) {
      const sn = ctx.createBufferSource()
      sn.buffer = noiseBuf
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 3400
      bp.Q.value = 0.8
      const sg = ctx.createGain()
      sg.gain.setValueAtTime(0.24, now)
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
      sn.connect(bp)
      bp.connect(sg)
      sg.connect(inputBus)
      sn.start(now)
      sn.stop(now + 0.15)
    }

    // 5. Airy hi-hat shimmer (16kHz band) on every 8th note
    const hh = ctx.createBufferSource()
    hh.buffer = noiseBuf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 8500
    const hg = ctx.createGain()
    hg.gain.setValueAtTime(step % 2 === 1 ? 0.16 : 0.09, now)
    hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
    hh.connect(hp)
    hp.connect(hg)
    hg.connect(inputBus)
    hh.start(now)
    hh.stop(now + 0.065)

    step += 1
  }

  return {
    updateBands(gains, qFactor) {
      const now = ctx.currentTime
      filters.forEach((f, idx) => {
        f.Q.setTargetAtTime(qFactor, now, 0.02)
        f.gain.setTargetAtTime((gains[idx] ?? 0) * 1.35, now, 0.02)
      })
    },
    readBandLevels() {
      analyser.getByteFrequencyData(freqBytes)
      // Sample 5 logarithmic bin buckets matching 60Hz, 250Hz, 1kHz, 4kHz, 16kHz
      const ranges: readonly [number, number][] = [
        [0, 3],
        [3, 8],
        [8, 22],
        [22, 52],
        [52, 110],
      ]
      return ranges.map(([lo, hi]) => {
        let sum = 0
        let count = 0
        for (let i = lo; i < Math.min(hi, freqBytes.length); i++) {
          sum += freqBytes[i] ?? 0
          count += 1
        }
        return count > 0 ? Math.min(1, sum / count / 205) : 0
      })
    },
    start() {
      if (timer) clearInterval(timer)
      fireStep()
      timer = setInterval(fireStep, 230)
    },
    stop() {
      if (timer) clearInterval(timer)
      timer = null
    },
    dispose() {
      if (timer) clearInterval(timer)
      timer = null
      void ctx.close().catch(() => {})
    },
  }
}
