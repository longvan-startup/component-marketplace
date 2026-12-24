/** High-DPI canvas renderer for MarketCandleChart (OHLC candles, volume, MA7, crosshair). */
import { type Candle, computeSma } from './market-candle-data'

const BULL = '#22c55e'
const BEAR = '#ef4444'

export function drawMarketCanvas(
  canvas: HTMLCanvasElement,
  candles: readonly Candle[],
  mode: 'candles' | 'line',
  hoverIndex: number | null,
  light = false,
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx || candles.length === 0) return
  const bullColor = light ? '#16a34a' : BULL
  const bearColor = light ? '#dc2626' : BEAR
  const width = canvas.clientWidth || 560
  const height = canvas.clientHeight || 228
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const padL = 12
  const padR = 54
  const padT = 14
  const padB = 24
  const plotW = Math.max(80, width - padL - padR)
  const plotH = Math.max(80, height - padT - padB)
  const volH = plotH * 0.22
  const priceH = plotH - volH - 10

  let minP = Number.POSITIVE_INFINITY
  let maxP = Number.NEGATIVE_INFINITY
  let maxV = 1
  for (const c of candles) {
    if (c.low < minP) minP = c.low
    if (c.high > maxP) maxP = c.high
    if (c.volume > maxV) maxV = c.volume
  }
  const rangeP = Math.max(1, maxP - minP)
  minP -= rangeP * 0.08
  maxP += rangeP * 0.08
  const yOf = (price: number) => padT + ((maxP - price) / (maxP - minP)) * priceH
  const step = plotW / candles.length
  const xOf = (idx: number) => padL + step * (idx + 0.5)

  // Horizontal hairline grid + right-axis price ticks
  ctx.font = '500 10px ui-monospace, monospace'
  ctx.textAlign = 'left'
  for (let i = 0; i <= 4; i += 1) {
    const ratio = i / 4
    const y = padT + ratio * priceH
    const p = maxP - ratio * (maxP - minP)
    ctx.strokeStyle = light ? 'rgba(24,24,27,0.08)' : 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padL, Math.round(y) + 0.5)
    ctx.lineTo(width - padR, Math.round(y) + 0.5)
    ctx.stroke()
    ctx.fillStyle = light ? '#71717a' : '#717680'
    ctx.fillText(p.toFixed(2), width - padR + 6, y + 3.5)
  }

  // Volume histogram
  const barW = Math.max(2, Math.min(10, step * 0.58))
  for (let i = 0; i < candles.length; i += 1) {
    const c = candles[i]
    if (!c) continue
    const bull = c.close >= c.open
    const h = (c.volume / maxV) * volH
    ctx.fillStyle = bull
      ? light
        ? 'rgba(22,163,74,0.2)'
        : 'rgba(34,197,94,0.22)'
      : light
        ? 'rgba(220,38,38,0.2)'
        : 'rgba(239,68,68,0.22)'
    ctx.fillRect(xOf(i) - barW / 2, padT + plotH - h, barW, h)
  }

  // Candles or smooth area line
  if (mode === 'candles') {
    const bodyW = Math.max(3, Math.min(12, step * 0.62))
    for (let i = 0; i < candles.length; i += 1) {
      const c = candles[i]
      if (!c) continue
      const x = xOf(i)
      const bull = c.close >= c.open
      const color = bull ? bullColor : bearColor
      ctx.strokeStyle = color
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.moveTo(x, yOf(c.high))
      ctx.lineTo(x, yOf(c.low))
      ctx.stroke()

      const top = yOf(Math.max(c.open, c.close))
      const bot = yOf(Math.min(c.open, c.close))
      ctx.fillStyle = color
      ctx.fillRect(x - bodyW / 2, top, bodyW, Math.max(1.5, bot - top))
    }
  } else {
    const first = candles[0]
    const last = candles[candles.length - 1]
    const up = (last?.close ?? 0) >= (first?.open ?? 0)
    const stroke = up ? bullColor : bearColor
    ctx.beginPath()
    candles.forEach((c, i) => {
      const x = xOf(i)
      const y = yOf(c.close)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.strokeStyle = stroke
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.lineTo(xOf(candles.length - 1), padT + priceH)
    ctx.lineTo(xOf(0), padT + priceH)
    ctx.closePath()
    const grad = ctx.createLinearGradient(0, padT, 0, padT + priceH)
    grad.addColorStop(0, up ? 'rgba(34,197,94,0.22)' : 'rgba(239,68,68,0.22)')
    grad.addColorStop(1, light ? 'rgba(255,255,255,0)' : 'rgba(14,16,19,0)')
    ctx.fillStyle = grad
    ctx.fill()
  }

  // MA7 overlay line
  const sma = computeSma(candles, 7)
  ctx.beginPath()
  sma.forEach((v, i) => {
    const x = xOf(i)
    const y = yOf(v)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.strokeStyle = light ? 'rgba(217,119,6,0.85)' : 'rgba(245,158,11,0.75)'
  ctx.lineWidth = 1.25
  ctx.stroke()

  // Magnetic crosshair + live right-axis badge
  const activeIdx =
    hoverIndex !== null ? Math.max(0, Math.min(candles.length - 1, hoverIndex)) : null
  if (activeIdx !== null) {
    const c = candles[activeIdx]
    if (c) {
      const cx = xOf(activeIdx)
      const cy = yOf(c.close)
      ctx.save()
      ctx.setLineDash([3, 3])
      ctx.strokeStyle = light ? 'rgba(24,24,27,0.38)' : 'rgba(228,228,231,0.45)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx, padT)
      ctx.lineTo(cx, padT + plotH)
      ctx.moveTo(padL, cy)
      ctx.lineTo(width - padR, cy)
      ctx.stroke()
      ctx.restore()

      ctx.fillStyle = light ? '#18181b' : '#e4e4e7'
      ctx.fillRect(width - padR + 2, cy - 8, padR - 4, 16)
      ctx.fillStyle = light ? '#ffffff' : '#0e1013'
      ctx.fillText(c.close.toFixed(2), width - padR + 6, cy + 3.5)

      ctx.fillStyle = light ? '#52525b' : '#a1a1aa'
      ctx.textAlign = 'center'
      ctx.fillText(c.label, Math.max(36, Math.min(width - padR - 28, cx)), height - 7)
    }
  }
}
