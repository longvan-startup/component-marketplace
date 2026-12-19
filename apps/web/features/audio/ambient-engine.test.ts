import { describe, expect, test } from 'bun:test'
import { AmbientEngine, isAudioDemoSlug } from './ambient-engine'

describe('ambient audio engine & component ducking map', () => {
  test('marks all sound-producing components for ambient auto-pause', () => {
    expect(isAudioDemoSlug('vinyl-sleeve')).toBe(true)
    expect(isAudioDemoSlug('rotary-knob')).toBe(true)
    expect(isAudioDemoSlug('tactile-controls')).toBe(true)
    expect(isAudioDemoSlug('hold-to-confirm')).toBe(true)
    expect(isAudioDemoSlug('kinetic-otp-vault')).toBe(true)
    expect(isAudioDemoSlug('spring-file-stack')).toBe(true)
    expect(isAudioDemoSlug('vernier-ruler')).toBe(true)
    expect(isAudioDemoSlug('sculpted-buttons')).toBe(true)
  })

  test('keeps ambient music running for silent visual components', () => {
    expect(isAudioDemoSlug('glass-bubble')).toBe(false)
    expect(isAudioDemoSlug('stone-skip')).toBe(false)
    expect(isAudioDemoSlug('image-accordion')).toBe(false)
    expect(isAudioDemoSlug('sand-earth-globe')).toBe(false)
    expect(isAudioDemoSlug('live-order-book')).toBe(false)
    expect(isAudioDemoSlug('split-flap')).toBe(false)
  })

  test('safely handles start, pause, and dispose without browser AudioContext', () => {
    const engine = new AmbientEngine()
    expect(engine.start()).toBe(false)
    expect(() => engine.pause()).not.toThrow()
    expect(() => engine.dispose()).not.toThrow()
  })
})
