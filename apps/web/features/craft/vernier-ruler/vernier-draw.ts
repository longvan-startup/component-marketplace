/** Canvas renderer and 2ms Web Audio click synthesizer for TactileVernierRuler. */
import { RULER_MAX, RULER_MIN, RULER_PX_PER_UNIT, tickHeightForOffset } from './vernier-physics'

export function playVernierClick(audioRef: { current: AudioContext | null }, major: boolean): void {
  if (typeof window === 'undefined' || !window.AudioContext) return
  try {
    if (!audioRef.current) audioRef.current = new window.AudioContext()
    const ctx = audioRef.current
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(major ? 1480 : 920, ctx.currentTime)
    gain.gain.setValueAtTime(major ? 0.055 : 0.022, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.018)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.02)
  } catch {
    /* AudioContext stays silent until a browser user gesture permits sound */
  }
}

export function drawVernierCanvas(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  value: number,
  magnify: number,
  dark = false,
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = stage.clientWidth || 560
  const height = stage.clientHeight || 112
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.font = '600 10px ui-monospace, monospace'
  ctx.textAlign = 'center'
  const center = width / 2
  const rgb = dark ? '244,244,246' : '24,24,23'

  for (let u = RULER_MIN; u <= RULER_MAX; u += 1) {
    const x = center + (u - value) * RULER_PX_PER_UNIT
    if (x < -20 || x > width + 20) continue
    const dist = Math.abs(x - center)
    const tick = tickHeightForOffset(u, dist, magnify)
    ctx.fillStyle = dist < 6 ? '#d9381e' : `rgba(${rgb},${tick.opacity.toFixed(2)})`
    ctx.fillRect(
      x - (tick.isMajor ? 0.9 : 0.6),
      height - tick.height - 12,
      tick.isMajor ? 1.8 : 1.2,
      tick.height,
    )
    if (tick.isMajor) {
      ctx.fillStyle = dist < 16 ? '#d9381e' : `rgba(${rgb},0.65)`
      ctx.fillText(String(u), x, 24)
    }
  }
}
