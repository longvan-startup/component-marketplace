import { describe, expect, test } from 'bun:test'
import { dispatchHoldConfirm, isPromiseLike, stepHoldProgress } from './hold-confirm-audio'
import { DEFAULT_HOLD_LABELS, resolveHoldView } from './hold-to-confirm-labels'

describe('hold-to-confirm stepper', () => {
  test('advances proportionally while holding and latches at 1.0', () => {
    const mid = stepHoldProgress(0, true, 50, 1000)
    expect(mid.pct).toBeCloseTo(0.05, 3)
    expect(mid.latched).toBe(false)

    const done = stepHoldProgress(0.97, true, 50, 1000)
    expect(done.pct).toBe(1)
    expect(done.latched).toBe(true)
  })

  test('recoils cleanly back to zero when released early', () => {
    const back = stepHoldProgress(0.4, false, 48, 1200)
    expect(back.pct).toBeCloseTo(0.2, 2)
    expect(back.latched).toBe(false)

    const zero = stepHoldProgress(0.05, false, 50, 1200)
    expect(zero.pct).toBe(0)
  })
})

describe('dispatchHoldConfirm', () => {
  test('detects promise-like values accurately', () => {
    expect(isPromiseLike(Promise.resolve())).toBe(true)
    const thenable = Object.defineProperty({}, 'then', { value: () => undefined })
    expect(isPromiseLike(thenable)).toBe(true)
    expect(isPromiseLike(undefined)).toBe(false)
    expect(isPromiseLike(null)).toBe(false)
    expect(isPromiseLike('done')).toBe(false)
  })

  test('resolves synchronously for undefined or sync handlers', () => {
    const events: string[] = []
    const callbacks = {
      onPending: () => events.push('pending'),
      onResolved: () => events.push('resolved'),
      onRejected: () => events.push('rejected'),
    }

    dispatchHoldConfirm(undefined, callbacks)
    dispatchHoldConfirm(() => undefined, callbacks)
    expect(events).toEqual(['resolved', 'resolved'])
  })

  test('routes synchronous throws to onRejected', () => {
    const events: string[] = []
    dispatchHoldConfirm(
      () => {
        throw new Error('boom')
      },
      {
        onPending: () => events.push('pending'),
        onResolved: () => events.push('resolved'),
        onRejected: () => events.push('rejected'),
      },
    )
    expect(events).toEqual(['rejected'])
  })

  test('enters pending before resolving or rejecting async handlers', async () => {
    const okEvents: string[] = []
    let resolveFn: () => void = () => undefined
    dispatchHoldConfirm(
      () =>
        new Promise<void>((resolve) => {
          resolveFn = resolve
        }),
      {
        onPending: () => okEvents.push('pending'),
        onResolved: () => okEvents.push('resolved'),
        onRejected: () => okEvents.push('rejected'),
      },
    )
    expect(okEvents).toEqual(['pending'])
    resolveFn()
    await Promise.resolve()
    expect(okEvents).toEqual(['pending', 'resolved'])

    const errEvents: string[] = []
    let rejectFn: (reason?: unknown) => void = () => undefined
    dispatchHoldConfirm(
      () =>
        new Promise<void>((_, reject) => {
          rejectFn = reject
        }),
      {
        onPending: () => errEvents.push('pending'),
        onResolved: () => errEvents.push('resolved'),
        onRejected: () => errEvents.push('rejected'),
      },
    )
    expect(errEvents).toEqual(['pending'])
    rejectFn(new Error('network'))
    await Promise.resolve()
    expect(errEvents).toEqual(['pending', 'rejected'])
  })
})

describe('resolveHoldView', () => {
  const base = {
    scenario: 'delete' as const,
    m: DEFAULT_HOLD_LABELS,
    hideScenarios: false,
    locked: false,
    confirming: false,
    error: false,
    earlyRelease: false,
  }

  test('preserves default catalog preview mode when production props are omitted', () => {
    const view = resolveHoldView(base)
    expect(view.showTabs).toBe(true)
    expect(view.displayTitle).toBe(DEFAULT_HOLD_LABELS.delTitle)
    expect(view.displayDesc).toBe(DEFAULT_HOLD_LABELS.delDesc)
    expect(view.idleLabel).toBe(DEFAULT_HOLD_LABELS.delIdle)
    expect(view.doneLabel).toBe(DEFAULT_HOLD_LABELS.delDone)
  })

  test('hides tabs when title, label, or hideScenarios is provided', () => {
    expect(resolveHoldView({ ...base, title: 'Revoke API key' }).showTabs).toBe(false)
    expect(resolveHoldView({ ...base, label: 'Hold to revoke' }).showTabs).toBe(false)
    expect(resolveHoldView({ ...base, hideScenarios: true }).showTabs).toBe(false)
  })

  test('displays custom title/description/label without leaking workspace copy', () => {
    const titleOnly = resolveHoldView({ ...base, title: 'Revoke API key' })
    expect(titleOnly.displayTitle).toBe('Revoke API key')
    expect(titleOnly.displayDesc).toBeUndefined()
    expect(titleOnly.idleLabel).toBe(DEFAULT_HOLD_LABELS.holdCue)
    expect(titleOnly.doneLabel).toBe(DEFAULT_HOLD_LABELS.lockedCue)

    const full = resolveHoldView({
      ...base,
      title: 'Revoke API key',
      description: 'Active clients stop authenticating immediately.',
      label: 'Hold to revoke key',
    })
    expect(full.displayTitle).toBe('Revoke API key')
    expect(full.displayDesc).toBe('Active clients stop authenticating immediately.')
    expect(full.idleLabel).toBe('Hold to revoke key')
    expect(full.doneLabel).toBe(DEFAULT_HOLD_LABELS.lockedCue)
  })

  test('reports confirming and error states clearly', () => {
    const pending = resolveHoldView({ ...base, confirming: true })
    expect(pending.statusState).toBe('confirming')
    expect(pending.statusText).toBe(DEFAULT_HOLD_LABELS.statusConfirming)

    const failed = resolveHoldView({ ...base, error: true })
    expect(failed.statusState).toBe('error')
    expect(failed.statusText).toBe(DEFAULT_HOLD_LABELS.statusError)
  })
})
