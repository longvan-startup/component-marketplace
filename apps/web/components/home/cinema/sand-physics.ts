/**
 * Retina 14,583-grain interactive sand simulation engine.
 */
import {
  buildBackdropBuffer,
  decodeBase64Bytes,
  drawSandSplat,
  fillPaletteColors,
  SAND_HEIGHT,
  SAND_WIDTH,
  type SandPalette,
} from './sand-colors'

export interface SandPayload {
  c1: number
  c2: number
  b1: string
  b2: string
}

export interface SandPointer {
  x: number
  y: number
  active: boolean
}

export class SandSimulation {
  readonly count: number
  private readonly tx: Float32Array
  private readonly ty: Float32Array
  private readonly px: Float32Array
  private readonly py: Float32Array
  private readonly vx: Float32Array
  private readonly vy: Float32Array
  private readonly rArr: Uint8Array
  private readonly gArr: Uint8Array
  private readonly bArr: Uint8Array
  private readonly aArr: Float32Array
  private readonly lumaArr: Float32Array
  private readonly drArr: Uint8Array
  private readonly dgArr: Uint8Array
  private readonly dbArr: Uint8Array
  private bgDark: Uint8ClampedArray | null = null
  private bgLight: Uint8ClampedArray | null = null

  constructor(payload: SandPayload, staticMode: boolean) {
    const raw1 = decodeBase64Bytes(payload.b1)
    const raw2 = decodeBase64Bytes(payload.b2)
    const count1 = Math.floor(raw1.length / 6)
    const count2 = Math.floor(raw2.length / 6)
    this.count = count1 + count2

    this.tx = new Float32Array(this.count)
    this.ty = new Float32Array(this.count)
    this.px = new Float32Array(this.count)
    this.py = new Float32Array(this.count)
    this.vx = new Float32Array(this.count)
    this.vy = new Float32Array(this.count)
    this.rArr = new Uint8Array(this.count)
    this.gArr = new Uint8Array(this.count)
    this.bArr = new Uint8Array(this.count)
    this.aArr = new Float32Array(this.count)
    this.lumaArr = new Float32Array(this.count)
    this.drArr = new Uint8Array(this.count)
    this.dgArr = new Uint8Array(this.count)
    this.dbArr = new Uint8Array(this.count)

    this.loadPacked(raw1, 0, 74, 28, 664, staticMode)
    this.loadPacked(raw2, count1, 822, 28, 664, staticMode)
  }

  private loadPacked(
    bytes: Uint8Array,
    startIdx: number,
    ox: number,
    oy: number,
    size: number,
    staticMode: boolean,
  ) {
    const cnt = Math.floor(bytes.length / 6)
    for (let k = 0; k < cnt; k += 1) {
      const o = k * 6
      const packed = ((bytes[o] ?? 0) << 16) | ((bytes[o + 1] ?? 0) << 8) | (bytes[o + 2] ?? 0)
      const idx = startIdx + k
      const x = ox + (((packed >>> 14) & 1023) / 1000) * size
      const y = oy + (((packed >>> 4) & 1023) / 1000) * size
      this.tx[idx] = x
      this.ty[idx] = y
      this.px[idx] = staticMode ? x : x + (Math.random() - 0.5) * 44
      this.py[idx] = staticMode ? y : y + (Math.random() - 0.5) * 44
      const r = bytes[o + 3] ?? 0
      const g = bytes[o + 4] ?? 0
      const b = bytes[o + 5] ?? 0
      this.rArr[idx] = r
      this.gArr[idx] = g
      this.bArr[idx] = b
      this.aArr[idx] = ((packed & 15) / 15) * 0.96
      this.lumaArr[idx] = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    }
  }

  rebuildColors(palette: SandPalette, isLight: boolean) {
    fillPaletteColors(
      this.count,
      palette,
      isLight,
      this.rArr,
      this.gArr,
      this.bArr,
      this.lumaArr,
      this.drArr,
      this.dgArr,
      this.dbArr,
    )
  }

  disperse() {
    for (let i = 0; i < this.count; i += 1) {
      const ang = Math.random() * Math.PI * 2
      const spd = 12 + Math.random() * 34
      this.vx[i] = (this.vx[i] ?? 0) + Math.cos(ang) * spd
      this.vy[i] = (this.vy[i] ?? 0) + Math.sin(ang) * spd
    }
  }

  stepAndRender(pxBuf: Uint8ClampedArray, pointer: SandPointer, isLight: boolean): boolean {
    if (isLight) {
      if (!this.bgLight) this.bgLight = buildBackdropBuffer(true)
      pxBuf.set(this.bgLight)
    } else {
      if (!this.bgDark) this.bgDark = buildBackdropBuffer(false)
      pxBuf.set(this.bgDark)
    }

    const radius = 124
    const radius2 = radius * radius
    let moving = pointer.active

    for (let i = 0; i < this.count; i += 1) {
      let x = this.px[i] ?? 0
      let y = this.py[i] ?? 0
      let vxi = this.vx[i] ?? 0
      let vyi = this.vy[i] ?? 0
      const txi = this.tx[i] ?? 0
      const tyi = this.ty[i] ?? 0

      if (pointer.active) {
        const dx = x - pointer.x
        const dy = y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < radius2 && d2 > 0.25) {
          const d = Math.sqrt(d2)
          const f = (1 - d / radius) * 10.5
          vxi += (dx / d) * f - (dy / d) * f * 0.25 + (Math.random() - 0.5) * 1.4
          vyi += (dy / d) * f + (dx / d) * f * 0.25 + (Math.random() - 0.5) * 1.4
        }
      }

      vxi = (vxi + (txi - x) * 0.11) * 0.78
      vyi = (vyi + (tyi - y) * 0.11) * 0.78
      x += vxi
      y += vyi
      this.px[i] = x
      this.py[i] = y
      this.vx[i] = vxi
      this.vy[i] = vyi

      if (
        !moving &&
        Math.max(Math.abs(txi - x), Math.abs(tyi - y), Math.abs(vxi), Math.abs(vyi)) > 0.04
      ) {
        moving = true
      }

      const ix = (x + 0.5) | 0
      const iy = (y + 0.5) | 0
      if (ix < 3 || ix >= SAND_WIDTH - 3 || iy < 3 || iy >= SAND_HEIGHT - 3) continue

      drawSandSplat(
        pxBuf,
        ix,
        iy,
        this.drArr[i] ?? 0,
        this.dgArr[i] ?? 0,
        this.dbArr[i] ?? 0,
        this.aArr[i] ?? 0,
        this.lumaArr[i] ?? 0,
        isLight,
      )
    }

    return moving
  }
}
