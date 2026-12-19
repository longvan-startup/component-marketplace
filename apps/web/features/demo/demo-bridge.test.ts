import { describe, expect, test } from 'bun:test'
import {
  createAutoplayMessage,
  createKnobsMessage,
  createThemeMessage,
  DEMO_CHANNEL,
  demoFrameSandbox,
  parseDemoMessage,
} from './demo-bridge'
import { defaultValues } from './demo-manifest'

describe('demo bridge', () => {
  test('accepts a ready message from a demo', () => {
    expect(parseDemoMessage({ source: DEMO_CHANNEL, version: 1, type: 'ready' })).toEqual({
      source: DEMO_CHANNEL,
      version: 1,
      type: 'ready',
    })
  })

  test('round-trips knob values', () => {
    const message = createKnobsMessage({ duration: 1.5, tone: 'soft' })
    expect(parseDemoMessage(message)).toEqual(message)
  })

  test('round-trips the autoplay switch and refuses a non-boolean one', () => {
    const message = createAutoplayMessage(true)
    expect(parseDemoMessage(message)).toEqual(message)
    expect(
      parseDemoMessage({ source: DEMO_CHANNEL, version: 1, type: 'autoplay', on: 'yes' }),
    ).toBeNull()
  })

  test('round-trips the stage theme message and rejects unknown themes', () => {
    const light = createThemeMessage('light')
    const dark = createThemeMessage('dark')
    expect(parseDemoMessage(light)).toEqual(light)
    expect(parseDemoMessage(dark)).toEqual(dark)
    expect(
      parseDemoMessage({ source: DEMO_CHANNEL, version: 1, type: 'theme', theme: 'sepia' }),
    ).toBeNull()
  })

  test('rejects messages from other channels, versions or shapes', () => {
    expect(parseDemoMessage({ source: 'other', version: 1, type: 'ready' })).toBeNull()
    expect(parseDemoMessage({ source: DEMO_CHANNEL, version: 2, type: 'ready' })).toBeNull()
    expect(parseDemoMessage({ source: DEMO_CHANNEL, version: 1, type: 'knobs' })).toBeNull()
    expect(
      parseDemoMessage({ source: DEMO_CHANNEL, version: 1, type: 'knobs', values: { x: {} } }),
    ).toBeNull()
    expect(parseDemoMessage('not an object')).toBeNull()
    expect(parseDemoMessage(null)).toBeNull()
  })
})

describe('defaultValues', () => {
  test('takes each knob default', () => {
    expect(
      defaultValues([
        { key: 'a', label: 'A', type: 'range', min: 0, max: 10, step: 1, default: 4 },
        {
          key: 'b',
          label: 'B',
          type: 'enum',
          options: [{ value: 'x', label: 'X' }],
          default: 'x',
        },
      ]),
    ).toEqual({ a: 4, b: 'x' })
  })
})

describe('demoFrameSandbox', () => {
  test('keeps the opaque origin outside development', () => {
    expect(demoFrameSandbox('production')).toBe('allow-scripts')
    expect(demoFrameSandbox('test')).toBe('allow-scripts')
    expect(demoFrameSandbox(undefined)).toBe('allow-scripts')
  })

  test('lets the dev server serve /_next to the frame', () => {
    expect(demoFrameSandbox('development')).toBe('allow-scripts allow-same-origin')
  })
})
