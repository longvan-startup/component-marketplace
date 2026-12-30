/** Pure XP progress stepping and square-wave sound cues for pixel UI primitives. */

export function applyXpDelta(
  level: number,
  xp: number,
  delta: number,
  maxXp = 100,
): { level: number; xp: number; leveledUp: boolean } {
  const safeMax = Math.max(10, maxXp)
  const raw = xp + delta
  if (raw >= safeMax) {
    return { level: level + 1, xp: raw % safeMax, leveledUp: true }
  }
  return { level, xp: Math.max(0, raw), leveledUp: false }
}

const sharedAudioRef: { current: AudioContext | null } = { current: null }

export function play8BitSfx(
  audioRef: { current: AudioContext | null },
  kind: 'blip' | 'coin' | 'levelup',
): void {
  if (typeof window === 'undefined') return
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return
  try {
    if (!audioRef.current) audioRef.current = new Ctor()
    const ctx = audioRef.current
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    const notes =
      kind === 'levelup'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'coin'
          ? [987.77, 1318.51]
          : [440]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(freq, now + i * 0.055)
      gain.gain.setValueAtTime(0.045, now + i * 0.055)
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.08)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.055)
      osc.stop(now + i * 0.055 + 0.085)
    })
  } catch {
    // ignore browser audio restriction
  }
}

export function triggerPixelSfx(kind: 'blip' | 'coin' | 'levelup' = 'blip'): void {
  play8BitSfx(sharedAudioRef, kind)
}
