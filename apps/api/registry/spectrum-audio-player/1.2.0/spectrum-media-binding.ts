/** HTMLAudioElement binding routed through MediaElementAudioSourceNode into an AnalyserNode. */

export interface MediaPlaybackCallbacks {
  onDuration?: (durationSec: number) => void
  onTimeUpdate?: (currentSec: number) => void
  onEnded?: () => void
  onError?: () => void
}

export interface MediaAudioHandle {
  seek: (seconds: number) => void
  dispose: () => void
}

export function createMediaBinding(
  ctx: AudioContext,
  analyser: AnalyserNode,
  audioUrl: string,
  startSec: number,
  callbacks: MediaPlaybackCallbacks,
): MediaAudioHandle | null {
  if (typeof Audio === 'undefined') return null
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})

  const audio = new Audio(audioUrl)
  audio.crossOrigin = 'anonymous'
  audio.preload = 'metadata'

  const source = ctx.createMediaElementSource(audio)
  source.connect(analyser)

  let disposed = false
  let seekPending: number | null = startSec > 0 ? startSec : null

  const applySeek = (targetSec: number) => {
    const hasDuration = Number.isFinite(audio.duration) && audio.duration > 0
    const clamped = hasDuration
      ? Math.max(0, Math.min(audio.duration, targetSec))
      : Math.max(0, targetSec)
    try {
      audio.currentTime = clamped
      seekPending = null
    } catch {
      seekPending = clamped
    }
  }

  const emitDuration = () => {
    if (!disposed && Number.isFinite(audio.duration) && audio.duration > 0) {
      callbacks.onDuration?.(audio.duration)
    }
  }

  const onMetadata = () => {
    emitDuration()
    if (!disposed && seekPending !== null) applySeek(seekPending)
  }
  const onTimeUpdate = () => {
    if (!disposed) callbacks.onTimeUpdate?.(audio.currentTime)
  }
  const onEnded = () => {
    if (!disposed) callbacks.onEnded?.()
  }
  const onError = () => {
    if (!disposed) callbacks.onError?.()
  }

  audio.addEventListener('loadedmetadata', onMetadata)
  audio.addEventListener('durationchange', emitDuration)
  audio.addEventListener('timeupdate', onTimeUpdate)
  audio.addEventListener('ended', onEnded)
  audio.addEventListener('error', onError)

  if (seekPending !== null && audio.readyState >= 1) applySeek(seekPending)

  void Promise.resolve(audio.play()).catch((err: unknown) => {
    const name = err instanceof Error ? err.name : ''
    if (!disposed && name !== 'AbortError') callbacks.onError?.()
  })

  return {
    seek(seconds) {
      if (!disposed) applySeek(seconds)
    },
    dispose() {
      if (disposed) return
      disposed = true
      audio.removeEventListener('loadedmetadata', onMetadata)
      audio.removeEventListener('durationchange', emitDuration)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      try {
        source.disconnect()
      } catch {
        // Source may already be disconnected during context shutdown.
      }
    },
  }
}
