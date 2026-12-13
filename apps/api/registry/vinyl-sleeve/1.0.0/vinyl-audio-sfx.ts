/** Synthesized turntable SFX (crackle, stylus lift/drop), genre percussion & synth voices. */
import { midiToVinylHz, type VinylTrackStyle } from './vinyl-audio-tracks'

export function buildCrackleBuffer(ctx: AudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 2)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let seed = 1337
  let last = 0
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const r = seed / 0xffffffff
    const white = r * 2 - 1
    last = last * 0.88 + white * 0.12
    const pop = r > 0.99945 ? (r - 0.99945) * 900 : 0
    data[i] = Math.max(-0.9, Math.min(0.9, last * 0.18 + pop))
  }
  return buf
}

function playNoiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  ms: number,
  freq: number,
  q: number,
  peak: number,
  delaySec = 0,
): void {
  const now = ctx.currentTime + delaySec
  const len = Math.max(64, Math.floor((ctx.sampleRate * ms) / 1000))
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const ch = buf.getChannelData(0)
  for (let i = 0; i < len; i += 1) ch[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(freq, now)
  bp.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(peak, now)
  g.gain.exponentialRampToValueAtTime(0.0008, now + ms / 1000)
  src.connect(bp)
  bp.connect(g)
  g.connect(dest)
  src.start(now)
}

/** Mechanical weighted cartridge thump + stylus groove touchdown hiss. */
export function triggerDropTonearmSfx(ctx: AudioContext, dest: AudioNode): void {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(142, now)
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.095)
  g.gain.setValueAtTime(0.32, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.115)
  osc.connect(g)
  g.connect(dest)
  osc.start(now)
  osc.stop(now + 0.125)
  playNoiseBurst(ctx, dest, 50, 2500, 1.15, 0.2, 0.025)
}

/** Crisp mechanical lever lift click + brief stylus groove lift-off scratch. */
export function triggerLiftTonearmSfx(ctx: AudioContext, dest: AudioNode): void {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(860, now)
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.032)
  g.gain.setValueAtTime(0.16, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.042)
  osc.connect(g)
  g.connect(dest)
  osc.start(now)
  osc.stop(now + 0.048)
  playNoiseBurst(ctx, dest, 38, 1850, 1.7, 0.14, 0.004)
}

/** Distinct subtle percussion per track genre (hi-hat, jazz brush, retro clap). */
export function triggerGenrePerc(
  ctx: AudioContext,
  dest: AudioNode,
  style: VinylTrackStyle,
  step: number,
): void {
  if (style === 'synth' && step % 2 === 1) {
    playNoiseBurst(ctx, dest, 22, 6800, 2.2, 0.055)
  } else if (style === 'jazz' && (step === 4 || step === 12)) {
    playNoiseBurst(ctx, dest, 75, 3400, 0.9, 0.055)
  } else if (style === 'citypop' && (step === 4 || step === 12)) {
    playNoiseBurst(ctx, dest, 45, 2200, 1.3, 0.09)
    playNoiseBurst(ctx, dest, 28, 4200, 1.5, 0.06, 0.012)
  }
}

function synthVoice(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  dur: number,
  peak: number,
  wave: OscillatorType,
  ratio: number,
  mix: number,
  atk: number,
) {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = wave
  osc.frequency.setValueAtTime(freq, now)
  g.gain.setValueAtTime(0.0008, now)
  g.gain.linearRampToValueAtTime(peak, now + atk)
  g.gain.exponentialRampToValueAtTime(0.0008, now + dur)
  osc.connect(g)
  if (mix > 0) {
    const o2 = ctx.createOscillator()
    const g2 = ctx.createGain()
    o2.type = 'sine'
    o2.frequency.setValueAtTime(freq * ratio, now)
    g2.gain.value = mix
    o2.connect(g2)
    g2.connect(g)
    o2.start(now)
    o2.stop(now + dur + 0.03)
  }
  g.connect(dest)
  osc.start(now)
  osc.stop(now + dur + 0.03)
}

/** Plays a single musical voice tuned to one of the four genre timbres. */
export function playVinylRoleNote(
  ctx: AudioContext,
  dest: AudioNode,
  style: VinylTrackStyle,
  role: 'chord' | 'bass' | 'melody',
  midi: number,
  rpm: number,
  stepSec: number,
): void {
  const hz = midiToVinylHz(midi, rpm)
  if (role === 'bass') {
    const w: OscillatorType =
      style === 'synth' ? 'sawtooth' : style === 'citypop' ? 'square' : 'triangle'
    const d = style === 'koto' ? stepSec * 5.2 : style === 'jazz' ? stepSec * 1.7 : stepSec * 0.9
    synthVoice(ctx, dest, hz, d, style === 'synth' ? 0.075 : 0.11, w, 0, 0, 0.01)
    return
  }
  if (role === 'melody') {
    if (style === 'koto') synthVoice(ctx, dest, hz, stepSec * 2.2, 0.085, 'sine', 2.98, 0.32, 0.006)
    else if (style === 'synth')
      synthVoice(ctx, dest, hz, stepSec * 0.85, 0.055, 'sawtooth', 2, 0.1, 0.008)
    else if (style === 'citypop')
      synthVoice(ctx, dest, hz, stepSec * 1.6, 0.07, 'sine', 4.01, 0.28, 0.007)
    else synthVoice(ctx, dest, hz, stepSec * 1.8, 0.06, 'triangle', 2, 0.14, 0.014)
    return
  }
  if (style === 'koto') synthVoice(ctx, dest, hz, stepSec * 6.5, 0.035, 'sine', 1.5, 0.1, 0.09)
  else if (style === 'synth')
    synthVoice(ctx, dest, hz, stepSec * 3.2, 0.032, 'sawtooth', 0, 0, 0.04)
  else if (style === 'citypop')
    synthVoice(ctx, dest, hz, stepSec * 1.4, 0.048, 'triangle', 3.01, 0.25, 0.008)
  else synthVoice(ctx, dest, hz, stepSec * 1.5, 0.052, 'triangle', 2, 0.16, 0.015)
}
