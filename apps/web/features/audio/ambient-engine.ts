/**
 * Plays the site's background music: "Calm Currents" by HoliznaCC0, released as
 * CC0 on freemusicarchive.org. The file streams on first playback only, and the
 * gain node carries the volume because iOS ignores `volume` on media elements.
 */
export { AUDIO_DEMO_SLUGS, isAudioDemoSlug } from './audio-demo-slugs'

const MUSIC_URL = '/audio/ambient.mp3'
const MASTER_VOLUME = 0.08
const SILENCE = 0.0001
const FADE_IN_SECONDS = 1.2
const FADE_OUT_SECONDS = 0.28

export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private music: HTMLAudioElement | null = null
  private stopTimer: ReturnType<typeof setTimeout> | null = null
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
      const music = new Audio()
      music.preload = 'none'
      music.loop = true
      music.src = MUSIC_URL

      const master = ctx.createGain()
      master.gain.value = SILENCE
      ctx.createMediaElementSource(music).connect(master)
      master.connect(ctx.destination)

      this.ctx = ctx
      this.music = music
      this.master = master
    }
    return this.ctx
  }

  private fadeTo(level: number, seconds: number): void {
    if (!this.ctx || !this.master) return
    const now = this.ctx.currentTime
    const gain = this.master.gain
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(Math.max(SILENCE, gain.value), now)
    gain.linearRampToValueAtTime(level, now + seconds)
  }

  private playMusic(): void {
    if (this.stopTimer) {
      clearTimeout(this.stopTimer)
      this.stopTimer = null
    }
    this.music
      ?.play()
      .then(() => this.kickoff())
      .catch(() => {})
  }

  private kickoff(): void {
    if (!this.wantPlay || this.ctx?.state !== 'running' || this.music?.paused !== false) return
    if (!this.active) {
      this.fadeTo(MASTER_VOLUME, FADE_IN_SECONDS)
      this.active = true
    }
    this.onStateChange?.(true)
  }

  start(): boolean {
    const ctx = this.ensureContext()
    if (!ctx) return false
    this.wantPlay = true
    if (ctx.state === 'running') {
      this.playMusic()
      return true
    }
    // Safari only allows play() inside the gesture itself, before resume() settles.
    if (navigator.userActivation?.isActive) this.playMusic()
    void ctx
      .resume()
      .then(() => {
        if (this.wantPlay) this.playMusic()
      })
      .catch(() => {})
    return false
  }

  pause(): void {
    this.wantPlay = false
    const wasActive = this.active
    this.active = false
    this.fadeTo(SILENCE, FADE_OUT_SECONDS)
    if (this.stopTimer) clearTimeout(this.stopTimer)
    this.stopTimer = setTimeout(() => this.music?.pause(), FADE_OUT_SECONDS * 1000)
    if (wasActive) this.onStateChange?.(false)
  }

  dispose(): void {
    this.pause()
    if (this.stopTimer) clearTimeout(this.stopTimer)
    this.stopTimer = null
    this.music?.pause()
    void this.ctx?.close().catch(() => {})
    this.ctx = null
    this.master = null
    this.music = null
  }
}
