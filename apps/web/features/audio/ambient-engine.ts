/**
 * Plays the site's background music: "Calm Currents" by HoliznaCC0, released as
 * CC0 on freemusicarchive.org. The gain node carries the volume because iOS
 * ignores `volume` on media elements. A dropped connection is retried, and the
 * song goes on from where it stopped.
 */
import { DEFAULT_VOLUME, volumeToGain } from './music-volume'

export { AUDIO_DEMO_SLUGS, isAudioDemoSlug } from './audio-demo-slugs'

export type MusicState = 'idle' | 'loading' | 'playing'

const MUSIC_URL = '/audio/ambient.mp3'
const SILENCE = 0.0001
const FADE_IN_SECONDS = 1.2
const FADE_OUT_SECONDS = 0.28
const VOLUME_GLIDE_SECONDS = 0.08
/** Shorter gaps are not worth showing as loading. */
const LOADING_AFTER_MS = 350
const RETRY_FIRST_MS = 1500
const RETRY_LONGEST_MS = 20_000

type Timer = ReturnType<typeof setTimeout> | undefined

export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private music: HTMLAudioElement | null = null
  private stopTimer: Timer
  private loadingTimer: Timer
  private retryTimer: Timer
  private retryMs = RETRY_FIRST_MS
  private resumeAt = 0
  private active = false
  private wantPlay = false
  private gain = volumeToGain(DEFAULT_VOLUME)
  private onStateChange?: (state: MusicState) => void

  setOnStateChange(cb?: (state: MusicState) => void): void {
    this.onStateChange = cb
  }

  isPlaying(): boolean {
    return this.active && this.ctx?.state === 'running'
  }

  setVolume(volume: number): void {
    this.gain = volumeToGain(volume)
    if (this.active) this.fadeTo(this.gain, VOLUME_GLIDE_SECONDS)
  }

  /** Fetches the song ahead of time so the first click is heard at once. */
  preload(): void {
    if (!this.ensureContext() || !this.music?.paused || this.music.readyState > 0) return
    this.music.preload = 'auto'
    this.music.load()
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
      music.addEventListener('playing', this.kickoff)
      music.addEventListener('waiting', this.showLoading)
      music.addEventListener('error', this.retryLater)
      window.addEventListener('online', this.retryNow)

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
    gain.linearRampToValueAtTime(Math.max(SILENCE, level), now + seconds)
  }

  private playMusic(): void {
    clearTimeout(this.stopTimer)
    const music = this.music
    if (!music) return
    if (music.error) this.reload(music)
    if (music.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) this.showLoading()
    music.play().then(this.kickoff, (reason: unknown) => {
      // The browser still wants a click, so nothing is loading.
      if ((reason as DOMException)?.name === 'NotAllowedError') this.settle('idle')
    })
  }

  private reload(music: HTMLAudioElement): void {
    music.load()
    if (this.resumeAt > 0) music.currentTime = this.resumeAt
  }

  private settle(state: MusicState): void {
    clearTimeout(this.loadingTimer)
    this.loadingTimer = undefined
    this.onStateChange?.(state)
  }

  private kickoff = (): void => {
    if (!this.wantPlay || this.ctx?.state !== 'running' || !this.music || this.music.paused) return
    if (this.music.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return
    clearTimeout(this.retryTimer)
    this.retryMs = RETRY_FIRST_MS
    if (!this.active) {
      this.fadeTo(this.gain, FADE_IN_SECONDS)
      this.active = true
    }
    this.settle('playing')
  }

  private showLoading = (): void => {
    if (!this.wantPlay || this.loadingTimer) return
    this.loadingTimer = setTimeout(() => {
      this.loadingTimer = undefined
      if (!this.wantPlay) return
      // Silent until data is back, then it fades in again instead of jumping in.
      this.active = false
      this.fadeTo(SILENCE, VOLUME_GLIDE_SECONDS)
      this.onStateChange?.('loading')
    }, LOADING_AFTER_MS)
  }

  private retryLater = (): void => {
    if (!this.wantPlay) return
    this.resumeAt = this.music?.currentTime || this.resumeAt
    this.showLoading()
    clearTimeout(this.retryTimer)
    this.retryTimer = setTimeout(this.retryNow, this.retryMs)
    this.retryMs = Math.min(RETRY_LONGEST_MS, this.retryMs * 2)
  }

  private retryNow = (): void => {
    if (this.wantPlay && this.music?.error) this.playMusic()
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
    this.active = false
    this.fadeTo(SILENCE, FADE_OUT_SECONDS)
    clearTimeout(this.retryTimer)
    clearTimeout(this.stopTimer)
    this.stopTimer = setTimeout(() => this.music?.pause(), FADE_OUT_SECONDS * 1000)
    this.settle('idle')
  }

  dispose(): void {
    this.pause()
    clearTimeout(this.stopTimer)
    this.music?.pause()
    if (typeof window !== 'undefined') window.removeEventListener('online', this.retryNow)
    void this.ctx?.close().catch(() => {})
    this.ctx = null
    this.master = null
    this.music = null
  }
}
