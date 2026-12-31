import { describe, expect, test } from 'bun:test'
import {
  formatChannelReadout,
  pointerAngleToNorm,
  snapToDetent,
  splitReadoutParts,
} from './rotary-knob-math'

describe('rotary-knob math', () => {
  test('quantizes normalized values onto exact detent angles across 270deg sweep', () => {
    expect(snapToDetent(0, 24)).toEqual({ step: 0, norm: 0, angleDeg: -135 })
    expect(snapToDetent(0.5, 24)).toEqual({ step: 12, norm: 0.5, angleDeg: 0 })
    expect(snapToDetent(1, 24)).toEqual({ step: 24, norm: 1, angleDeg: 135 })
    expect(snapToDetent(1.4, 24).step).toBe(24)
    expect(snapToDetent(-0.3, 24).step).toBe(0)
  })

  test('tracks pointer angle around center and blocks bottom dead-zone wraparound', () => {
    expect(pointerAngleToNorm(100, 100, 100, 20, 0.5)).toBeCloseTo(0.5, 2)
    expect(pointerAngleToNorm(100, 100, 180, 100, 0.5)).toBeCloseTo(0.833, 2)
    expect(pointerAngleToNorm(100, 100, 100, 180, 0.92)).toBe(1)
    expect(pointerAngleToNorm(100, 100, 100, 180, 0.08)).toBe(0)
  })

  test('formats Gain, Filter, Tempo, and custom readout parts accurately', () => {
    expect(formatChannelReadout('gain', 0)).toBe('-48.0 dB')
    expect(formatChannelReadout('gain', 1)).toBe('+12.0 dB')
    expect(formatChannelReadout('filter', 0)).toBe('80 Hz')
    expect(formatChannelReadout('filter', 1)).toBe('18.40 kHz')
    expect(formatChannelReadout('tempo', 0.5)).toBe('120 BPM')
    expect(splitReadoutParts('-2.0 EV')).toEqual({ value: '-2.0', unit: 'EV' })
  })
})
