/** Material presets and damped 3D spring-tilt physics for MetallicIdentityCard. */

export type CardPresetId = 'titanium' | 'id' | 'gold'

export interface CardMaterialPreset {
  id: CardPresetId
  surface: string
  backSurface: string
  ink: string
  mutedInk: string
  border: string
  chipBg: string
  number: string
  holder: string
  expiry: string
  serial: string
  issuer: string
  cvv: string
}

export const CARD_PRESETS: Record<CardPresetId, CardMaterialPreset> = {
  titanium: {
    id: 'titanium',
    surface: 'linear-gradient(135deg, #24262c 0%, #131418 46%, #1f2229 100%)',
    backSurface: 'linear-gradient(145deg, #1b1d22 0%, #101114 55%, #1c1f25 100%)',
    ink: '#f1f2f5',
    mutedInk: '#9398a6',
    border: 'rgba(255,255,255,0.16)',
    chipBg: 'linear-gradient(135deg, #e7d09c 0%, #b5924c 52%, #f1dea9 100%)',
    number: '4532  8910  4402  9814',
    holder: 'DAO DUNG VAN',
    expiry: '08 / 29',
    serial: 'TI-0428-VN',
    issuer: 'LUVA PRIVATE',
    cvv: '847',
  },
  id: {
    id: 'id',
    surface: 'linear-gradient(140deg, #f3f1eb 0%, #e4e1d8 52%, #edeae2 100%)',
    backSurface: 'linear-gradient(140deg, #e8e5dc 0%, #dad7ce 100%)',
    ink: '#171716',
    mutedInk: '#64625b',
    border: 'rgba(23,23,22,0.16)',
    chipBg: 'linear-gradient(135deg, #d7d6d2 0%, #a9a8a2 100%)',
    number: 'LV — 0104 — STUDIO',
    holder: 'NGUYEN TU MINH LONG',
    expiry: '2026 — 2028',
    serial: 'KEY-908-ALPHA',
    issuer: 'LUVA STUDIO PASS',
    cvv: '319',
  },
  gold: {
    id: 'gold',
    surface: 'linear-gradient(135deg, #e4cb90 0%, #b69149 48%, #d7ba78 100%)',
    backSurface: 'linear-gradient(145deg, #c7a35b 0%, #9b7837 55%, #bf9a51 100%)',
    ink: '#1d1609',
    mutedInk: '#52401b',
    border: 'rgba(255,244,214,0.45)',
    chipBg: 'linear-gradient(135deg, #f5e6bf 0%, #c6a051 55%, #faeec9 100%)',
    number: '5241  6018  3390  1108',
    holder: 'LUVA RESERVE',
    expiry: '11 / 30',
    serial: 'AU-999-PRO',
    issuer: 'PRIVATE RESERVE',
    cvv: '604',
  },
}

export interface TiltState {
  rx: number
  ry: number
  vx: number
  vy: number
}

/** Computes target tilt angles (deg) and normalized sheen coords from pointer ratio [0..1]. */
export function computeCardTilt(nx: number, ny: number, maxTilt: number) {
  const cx = Math.max(-1, Math.min(1, (nx - 0.5) * 2))
  const cy = Math.max(-1, Math.min(1, (ny - 0.5) * 2))
  return {
    targetRx: Number((-cy * maxTilt).toFixed(3)),
    targetRy: Number((cx * maxTilt).toFixed(3)),
    sheenX: Math.round(Math.max(0, Math.min(100, nx * 100))),
    sheenY: Math.round(Math.max(0, Math.min(100, ny * 100))),
  }
}

/** Advances damped spring tilt one frame; reports `settled` so the loop can sleep at rest. */
export function stepTiltSpring(
  cur: TiltState,
  targetRx: number,
  targetRy: number,
): TiltState & { settled: boolean } {
  const stiffness = 0.14
  const damping = 0.78
  const vx = (cur.vx + (targetRx - cur.rx) * stiffness) * damping
  const vy = (cur.vy + (targetRy - cur.ry) * stiffness) * damping
  const rx = cur.rx + vx
  const ry = cur.ry + vy
  const settled =
    Math.abs(targetRx - rx) < 0.03 &&
    Math.abs(targetRy - ry) < 0.03 &&
    Math.abs(vx) < 0.02 &&
    Math.abs(vy) < 0.02
  return settled
    ? { rx: targetRx, ry: targetRy, vx: 0, vy: 0, settled: true }
    : { rx, ry, vx, vy, settled: false }
}
