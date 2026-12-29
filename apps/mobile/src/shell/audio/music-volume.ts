/** Volume scale of the background music (0 to 100), with the same loudness as the web. */
export const VOLUME_STEP = 5
export const DEFAULT_VOLUME = 50

/** Turning the music back on never lands below this, so it is always audible. */
const QUIETEST_RESTORE = 10
/** Player level at 100. Squared below, so the default of 50 plays at 0.08. */
const LOUDEST = 0.32

export function parseVolume(saved: string | null): number {
  const value = Number.parseInt(saved ?? '', 10)
  return Number.isNaN(value) ? DEFAULT_VOLUME : Math.min(100, Math.max(0, value))
}

/** Loudness is heard on a curve: squaring makes the slider feel even. */
export function playerLevel(volume: number): number {
  return LOUDEST * (volume / 100) ** 2
}

export function restoredVolume(volume: number): number {
  return volume < QUIETEST_RESTORE ? DEFAULT_VOLUME : volume
}

/** Volume under a finger at `x` on a slider of this width. */
export function volumeAt(x: number, width: number): number {
  'worklet'
  const ratio = Math.min(1, Math.max(0, x / width))
  return Math.round((ratio * 100) / VOLUME_STEP) * VOLUME_STEP
}
