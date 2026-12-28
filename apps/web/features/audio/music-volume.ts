/** Volume scale of the background music, as shown on the slider (0 to 100). */
export const VOLUME_STEP = 5
export const DEFAULT_VOLUME = 50

/** Turning the music back on never lands below this, so it is always audible. */
const QUIETEST_RESTORE = 10
/** Gain at 100. Squared below, so the default of 50 gives a gain of 0.08. */
const LOUDEST_GAIN = 0.32

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME
  return Math.min(100, Math.max(0, Math.round(value)))
}

/** Loudness is heard on a curve: a squared gain makes the slider feel even. */
export function volumeToGain(volume: number): number {
  return LOUDEST_GAIN * (clampVolume(volume) / 100) ** 2
}

export function restoredVolume(volume: number): number {
  return volume < QUIETEST_RESTORE ? DEFAULT_VOLUME : volume
}
