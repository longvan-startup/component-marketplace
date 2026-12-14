import { describe, expect, it } from 'bun:test'
import { createVinylAudioEngine } from './vinyl-audio'
import { midiToVinylHz, stepDurationMs, VINYL_TRACKS } from './vinyl-audio-tracks'

describe('vinyl audio tracks & RPM coupling', () => {
  it('computes concert pitch at 33 RPM and shifts pitch/tempo proportionally with RPM', () => {
    expect(midiToVinylHz(69, 33)).toBeCloseTo(440, 2)
    expect(midiToVinylHz(69, 45)).toBeGreaterThan(440)
    expect(midiToVinylHz(69, 24)).toBeLessThan(440)

    const slow = stepDurationMs(90, 24)
    const base = stepDurationMs(90, 33)
    const fast = stepDurationMs(90, 45)
    expect(slow).toBeGreaterThan(base)
    expect(base).toBeGreaterThan(fast)
  })

  it('defines four distinct musical genres and non-empty tracks', () => {
    const styles = new Set(Object.values(VINYL_TRACKS).map((t) => t.style))
    expect(styles.size).toBe(4)
    for (const track of Object.values(VINYL_TRACKS)) {
      expect(track.chords.length).toBeGreaterThanOrEqual(4)
      expect(track.bass.length).toBe(16)
      expect(track.melody.length).toBe(16)
    }
  })

  it('exposes safe running state and unlock/dispose lifecycle without browser AudioContext', () => {
    const states: boolean[] = []
    const engine = createVinylAudioEngine({ onRunningChange: (v) => states.push(v) })
    expect(engine.isRunning()).toBe(false)
    expect(() => engine.unlock()).not.toThrow()
    expect(engine.isRunning()).toBe(false)
    expect(() => engine.dispose()).not.toThrow()
  })
})
