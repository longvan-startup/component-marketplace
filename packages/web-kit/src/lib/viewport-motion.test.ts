import { afterEach, describe, expect, it } from 'bun:test'
import { observeMotion } from './viewport-motion'

const origIO = globalThis.IntersectionObserver
const origDoc = globalThis.document

afterEach(() => {
  globalThis.IntersectionObserver = origIO
  if (origDoc === undefined) {
    // @ts-expect-error test cleanup
    delete globalThis.document
  } else {
    globalThis.document = origDoc
  }
})

describe('observeMotion', () => {
  it('pauses when element leaves viewport or tab hides, resumes when visible, and disconnects cleanly', () => {
    let ioCallback: ((entries: IntersectionObserverEntry[]) => void) | undefined
    let disconnected = false
    const listeners = new Set<() => void>()
    let hidden = false

    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
        ioCallback = cb
      }
      observe() {}
      disconnect() {
        disconnected = true
      }
      unobserve() {}
      takeRecords() {
        return []
      }
      root = null
      rootMargin = ''
      thresholds = []
    } as unknown as typeof IntersectionObserver

    globalThis.document = {
      get hidden() {
        return hidden
      },
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    } as unknown as Document

    let paused = false
    const anim = {
      pause: () => {
        paused = true
      },
      resume: () => {
        paused = false
      },
    }

    const cleanup = observeMotion({} as Element, [anim])
    // Starts paused until IntersectionObserver confirms element is in viewport.
    expect(paused).toBe(true)

    ioCallback?.([{ isIntersecting: true } as IntersectionObserverEntry])
    expect(paused).toBe(false)

    ioCallback?.([{ isIntersecting: false } as IntersectionObserverEntry])
    expect(paused).toBe(true)

    ioCallback?.([{ isIntersecting: true } as IntersectionObserverEntry])
    expect(paused).toBe(false)

    hidden = true
    for (const fn of listeners) fn()
    expect(paused).toBe(true)

    hidden = false
    for (const fn of listeners) fn()
    expect(paused).toBe(false)

    cleanup()
    expect(disconnected).toBe(true)
    expect(listeners.size).toBe(0)
  })
})
