import { afterEach, describe, expect, test } from 'bun:test'
import { createSpectrumAudioSession } from './spectrum-audio-engine'
import { normalizeAudioUrl } from './spectrum-logic'
import { createMediaBinding } from './spectrum-media-binding'
import { resolveTrackEnd } from './spectrum-playback-runner'

type Listener = () => void

class MockAudioElement {
  url: string
  crossOrigin: string | null = null
  preload = ''
  duration = 120
  currentTime = 0
  readyState = 0
  paused = true
  playCalls = 0
  pauseCalls = 0
  loadCalls = 0
  removedAttrs: string[] = []
  listeners = new Map<string, Set<Listener>>()

  constructor(url: string) {
    this.url = url
  }

  addEventListener(type: string, fn: Listener) {
    const set = this.listeners.get(type) ?? new Set<Listener>()
    set.add(fn)
    this.listeners.set(type, set)
  }

  removeEventListener(type: string, fn: Listener) {
    this.listeners.get(type)?.delete(fn)
  }

  emit(type: string) {
    for (const fn of this.listeners.get(type) ?? []) fn()
  }

  removeAttribute(name: string) {
    this.removedAttrs.push(name)
  }

  play() {
    this.playCalls += 1
    this.paused = false
    return nextPlayBehavior()
  }

  pause() {
    this.pauseCalls += 1
    this.paused = true
  }

  load() {
    this.loadCalls += 1
  }
}

let createdAudio: MockAudioElement[] = []
let nextPlayBehavior: () => Promise<void> = () => Promise.resolve()

function makeMockAudio(url: string) {
  const el = new MockAudioElement(url)
  createdAudio.push(el)
  return el
}

let activeMockCtx: ReturnType<typeof createMockAudioContext>['ctx'] | null = null

function mockAudioContextCtor() {
  return activeMockCtx
}

const originalAudio = globalThis.Audio
const originalWindow = globalThis.window

afterEach(() => {
  createdAudio = []
  activeMockCtx = null
  nextPlayBehavior = () => Promise.resolve()
  globalThis.Audio = originalAudio
  globalThis.window = originalWindow
})

function createMockAudioContext() {
  const events: string[] = []
  const analyser = {
    fftSize: 0,
    smoothingTimeConstant: 0,
    frequencyBinCount: 64,
    connect: (dest: unknown) => events.push(`analyser->${String(dest)}`),
    getByteFrequencyData: (arr: Uint8Array) => arr.fill(100),
  }
  const sourceDisconnects: number[] = []
  const sourceConnections: unknown[] = []
  const gainNode = {
    gain: {
      value: 0,
      setValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
    },
    connect: (target: unknown) => {
      events.push(target === analyser ? 'master->analyser' : 'master->other')
    },
  }
  const ctx = {
    state: 'suspended' as AudioContextState,
    currentTime: 0,
    destination: 'destination',
    resume: () => {
      events.push('ctx.resume')
      ctx.state = 'running'
      return Promise.resolve()
    },
    close: () => {
      events.push('ctx.close')
      return Promise.resolve()
    },
    createAnalyser: () => analyser,
    createGain: () => gainNode,
    createMediaElementSource: (_el: HTMLMediaElement) => ({
      connect: (target: unknown) => {
        sourceConnections.push(target)
        events.push(target === analyser ? 'source->analyser' : 'source->other')
      },
      disconnect: () => {
        sourceDisconnects.push(1)
        events.push('source.disconnect')
      },
    }),
    createOscillator: () => ({
      type: 'sine',
      frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
      connect: () => {},
      start: () => {
        events.push('osc.start')
      },
      stop: () => {},
    }),
  }
  return { ctx, analyser, events, sourceDisconnects, sourceConnections }
}

describe('normalizeAudioUrl', () => {
  test('returns trimmed URL when non-empty and undefined otherwise', () => {
    expect(normalizeAudioUrl(undefined)).toBeUndefined()
    expect(normalizeAudioUrl('   ')).toBeUndefined()
    expect(normalizeAudioUrl('  https://cdn.example.com/a.mp3  ')).toBe(
      'https://cdn.example.com/a.mp3',
    )
  })
})

describe('createMediaBinding', () => {
  test('routes crossOrigin anonymous Audio through MediaElementAudioSourceNode into AnalyserNode', () => {
    globalThis.Audio = makeMockAudio as unknown as typeof Audio
    const mock = createMockAudioContext()
    const seen = { duration: 0, time: 0, ended: 0, errors: 0 }
    const handle = createMediaBinding(
      mock.ctx as unknown as AudioContext,
      mock.analyser as unknown as AnalyserNode,
      'https://cdn.example.com/song.mp3',
      24,
      {
        onDuration: (d) => {
          seen.duration = d
        },
        onTimeUpdate: (t) => {
          seen.time = t
        },
        onEnded: () => {
          seen.ended += 1
        },
        onError: () => {
          seen.errors += 1
        },
      },
    )

    expect(handle).not.toBeNull()
    const audio = createdAudio[0]
    expect(audio?.url).toBe('https://cdn.example.com/song.mp3')
    expect(audio?.crossOrigin).toBe('anonymous')
    expect(audio?.playCalls).toBe(1)
    expect(mock.sourceConnections[0]).toBe(mock.analyser)
    expect(mock.events).toContain('ctx.resume')
    expect(mock.events).toContain('source->analyser')

    audio?.emit('loadedmetadata')
    expect(seen.duration).toBe(120)
    expect(audio?.currentTime).toBe(24)

    if (audio) audio.currentTime = 41.5
    audio?.emit('timeupdate')
    expect(seen.time).toBe(41.5)

    handle?.seek(999)
    expect(audio?.currentTime).toBe(120)

    audio?.emit('ended')
    expect(seen.ended).toBe(1)

    handle?.dispose()
    handle?.dispose()
    expect(audio?.pauseCalls).toBe(1)
    expect(audio?.loadCalls).toBe(1)
    expect(audio?.removedAttrs).toEqual(['src'])
    expect(mock.sourceDisconnects.length).toBe(1)

    audio?.emit('error')
    audio?.emit('ended')
    expect(seen.errors).toBe(0)
    expect(seen.ended).toBe(1)
  })

  test('ignores AbortError and surfaces non-abort play failures', async () => {
    globalThis.Audio = makeMockAudio as unknown as typeof Audio
    const mock = createMockAudioContext()
    let errors = 0

    nextPlayBehavior = () =>
      Promise.reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))
    createMediaBinding(
      mock.ctx as unknown as AudioContext,
      mock.analyser as unknown as AnalyserNode,
      'https://cdn.example.com/abort.mp3',
      0,
      {
        onError: () => {
          errors += 1
        },
      },
    )
    await Promise.resolve()
    await Promise.resolve()
    expect(errors).toBe(0)

    nextPlayBehavior = () => Promise.reject(new Error('NotAllowedError'))
    createMediaBinding(
      mock.ctx as unknown as AudioContext,
      mock.analyser as unknown as AnalyserNode,
      'https://cdn.example.com/blocked.mp3',
      0,
      {
        onError: () => {
          errors += 1
        },
      },
    )
    await Promise.resolve()
    await Promise.resolve()
    expect(errors).toBe(1)
  })
})

describe('createSpectrumAudioSession', () => {
  test('disposes previous media handle on track switch and closes context on dispose', () => {
    globalThis.Audio = makeMockAudio as unknown as typeof Audio
    const mock = createMockAudioContext()
    activeMockCtx = mock.ctx
    globalThis.window = { AudioContext: mockAudioContextCtor } as unknown as Window &
      typeof globalThis

    const session = createSpectrumAudioSession()
    expect(session).not.toBeNull()
    expect(mock.events).toContain('master->analyser')
    expect(mock.events).toContain('analyser->destination')

    session?.attachMedia('https://cdn.example.com/1.mp3', 0, {})
    session?.attachMedia('https://cdn.example.com/2.mp3', 0, {})
    expect(createdAudio[0]?.pauseCalls).toBe(1)
    expect(createdAudio[0]?.removedAttrs).toEqual(['src'])

    session?.triggerStep(
      { id: 's', title: 'S', artist: 'A', bpm: 100, durationSec: 60, notes: [220] },
      0,
    )
    expect(mock.events).toContain('osc.start')

    session?.dispose()
    expect(createdAudio[1]?.pauseCalls).toBe(1)
    expect(mock.events).toContain('ctx.close')
  })
})

describe('resolveTrackEnd', () => {
  test('advances multi-track lists unless hideTrackList is enabled', () => {
    const tracks = [
      { id: 'a', title: 'A', artist: 'X', bpm: 90, durationSec: 30, notes: [220] },
      { id: 'b', title: 'B', artist: 'Y', bpm: 95, durationSec: 40, notes: [261] },
    ]
    expect(resolveTrackEnd(tracks, 0, false)).toEqual({
      action: 'advance',
      nextIdx: 1,
      nextTrack: tracks[1],
    })
    expect(resolveTrackEnd(tracks, 1, false)).toEqual({
      action: 'advance',
      nextIdx: 0,
      nextTrack: tracks[0],
    })
    expect(resolveTrackEnd(tracks, 0, true)).toEqual({ action: 'stop' })
    expect(resolveTrackEnd([tracks[0] as (typeof tracks)[number]], 0, false)).toEqual({
      action: 'stop',
    })
  })
})
