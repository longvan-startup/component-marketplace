/**
 * Pure Web Audio upbeat lounge synthesizer for Luva UI. Plays sunny kalimba /
 * marimba plucks over warm Rhodes chords with smooth fades and zero audio files.
 */
import {
  AMBIENT_BARS,
  AMBIENT_MASTER_VOLUME,
  AMBIENT_STEP_MS,
  AMBIENT_STEPS_PER_BAR,
  type AmbientBar,
} from './ambient-score'

export { AUDIO_DEMO_SLUGS, isAudioDemoSlug } from './ambient-score'

export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private filter: BiquadFilterNode | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private step = 0
  private active = false
  private wantPlay = false
  private onStateChange?: (playing: boolean) => void

  constructor(onStateChange?: (playing: boolean) => void) {
    this.onStateChange = onStateChange
  }

  setOnStateChange(cb?: (playing: boolean) => void): void {
    this.onStateChange = cb
  }

  isPlaying(): boolean {
    return this.active && this.ctx?.state === 'running'
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      const ctx = new Ctor()
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 3400
      filter.Q.value = 0.6

      const master = ctx.createGain()
      master.gain.value = 0.0001
      filter.connect(master)
      master.connect(ctx.destination)

      this.ctx = ctx
      this.filter = filter
      this.master = master
    }
    return this.ctx
  }

  private triggerPluck(freq: number, now: number, peak: number, decay: number): void {
    const ctx = this.ctx
    const target = this.filter
    if (!ctx || !target) return
    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const gain = ctx.createGain()
    const overGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    overtone.type = 'triangle'
    overtone.frequency.setValueAtTime(freq * 2, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(peak, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)
    overGain.gain.setValueAtTime(0.0001, now)
    overGain.gain.linearRampToValueAtTime(peak * 0.22, now + 0.008)
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.45)
    osc.connect(gain)
    overtone.connect(overGain)
    gain.connect(target)
    overGain.connect(target)
    osc.start(now)
    overtone.start(now)
    osc.stop(now + decay + 0.04)
    overtone.stop(now + decay * 0.5 + 0.04)
  }

  private triggerPad(bar: AmbientBar, now: number): void {
    const ctx = this.ctx
    const target = this.filter
    if (!ctx || !target) return
    const dur = (AMBIENT_STEP_MS * AMBIENT_STEPS_PER_BAR) / 1000 + 0.35

    this.triggerPluck(bar.bass, now, 0.26, 1.35)
    bar.pad.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now)
      osc.detune.setValueAtTime((idx - 1.5) * 3, now)

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(0.075, now + 0.18 + idx * 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

      osc.connect(gain)
      gain.connect(target)
      osc.start(now + idx * 0.02)
      osc.stop(now + dur + 0.05)
    })
  }

  private playStep(): void {
    const ctx = this.ctx
    if (ctx?.state !== 'running') return

    const barIdx = Math.floor(this.step / AMBIENT_STEPS_PER_BAR) % AMBIENT_BARS.length
    const beat = this.step % AMBIENT_STEPS_PER_BAR
    const bar = AMBIENT_BARS[barIdx] ?? AMBIENT_BARS[0]
    this.step = (this.step + 1) % (AMBIENT_BARS.length * AMBIENT_STEPS_PER_BAR)

    const now = ctx.currentTime
    if (beat === 0) this.triggerPad(bar, now)
    if (beat === 4) this.triggerPluck(bar.bass * 1.5, now, 0.14, 0.65)

    const note = bar.plucks[beat]
    if (note) {
      const accent = beat === 0 || beat === 3 ? 0.22 : 0.15
      this.triggerPluck(note, now, accent, 0.42)
    }
  }

  private kickoff(): void {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master || ctx.state !== 'running') return
    if (this.active) {
      this.onStateChange?.(true)
      return
    }
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
    master.gain.linearRampToValueAtTime(AMBIENT_MASTER_VOLUME, now + 0.55)
    this.active = true
    this.playStep()
    this.timer = setInterval(() => this.playStep(), AMBIENT_STEP_MS)
    this.onStateChange?.(true)
  }

  start(): boolean {
    const ctx = this.ensureContext()
    if (!ctx || !this.master) return false
    this.wantPlay = true
    if (ctx.state === 'running') {
      this.kickoff()
      return true
    }
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (this.wantPlay && this.ctx?.state === 'running') this.kickoff()
        })
        .catch(() => {})
    }
    return false
  }

  pause(): void {
    this.wantPlay = false
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    const wasActive = this.active
    this.active = false
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.28)
    }
    if (wasActive) this.onStateChange?.(false)
  }

  dispose(): void {
    this.pause()
    if (this.ctx) {
      void this.ctx.close().catch(() => {})
      this.ctx = null
      this.master = null
      this.filter = null
    }
  }
}
