import { describe, expect, test } from 'bun:test'
import {
  createDeviceVerifyAttemptGuard,
  DEVICE_VERIFY_ACCOUNT_MAX_FAILURES,
  DEVICE_VERIFY_IP_MAX_FAILURES,
  DEVICE_VERIFY_LOCKOUT_MS,
} from './device-guard'

describe('createDeviceVerifyAttemptGuard', () => {
  test('locks an account after 5 failed attempts, recovers after cooldown, and resets on success', () => {
    let clock = 1_000_000
    const guard = createDeviceVerifyAttemptGuard({ now: () => clock })
    const subject = { userId: 'user-1', ip: '203.0.113.10' }

    for (let i = 0; i < DEVICE_VERIFY_ACCOUNT_MAX_FAILURES - 1; i += 1) {
      expect(guard.recordFailure(subject)).toEqual({ locked: false })
      expect(guard.checkLocked(subject)).toEqual({ locked: false })
    }

    const lockedResult = guard.recordFailure(subject)
    expect(lockedResult).toEqual({
      locked: true,
      retryAfterSeconds: DEVICE_VERIFY_LOCKOUT_MS / 1000,
    })

    // Still locked during cooldown.
    clock += 60_000
    expect(guard.checkLocked(subject)).toEqual({
      locked: true,
      retryAfterSeconds: (DEVICE_VERIFY_LOCKOUT_MS - 60_000) / 1000,
    })

    // Recovers after lockout elapses.
    clock += DEVICE_VERIFY_LOCKOUT_MS
    expect(guard.checkLocked(subject)).toEqual({ locked: false })

    // Success resets account counter before lockout.
    guard.recordFailure(subject)
    guard.recordFailure(subject)
    guard.recordSuccess({ userId: subject.userId })
    for (let i = 0; i < DEVICE_VERIFY_ACCOUNT_MAX_FAILURES - 1; i += 1) {
      expect(guard.recordFailure(subject)).toEqual({ locked: false })
    }
    expect(guard.recordFailure(subject).locked).toBe(true)
  })

  test('locks an IP after 15 failures across multiple accounts and ignores single-user success', () => {
    let clock = 2_000_000
    const guard = createDeviceVerifyAttemptGuard({ now: () => clock })
    const ip = '198.51.100.42'

    for (let i = 0; i < DEVICE_VERIFY_IP_MAX_FAILURES - 1; i += 1) {
      const userId = `user-${i}`
      expect(guard.recordFailure({ userId, ip })).toEqual({ locked: false })
      if (i === 5) {
        // One legitimate user succeeding does not clear the IP counter.
        guard.recordSuccess({ userId })
      }
    }

    const locked = guard.recordFailure({ userId: 'user-final', ip })
    expect(locked.locked).toBe(true)
    expect(guard.checkLocked({ userId: 'brand-new-user', ip }).locked).toBe(true)

    clock += DEVICE_VERIFY_LOCKOUT_MS + 1
    expect(guard.checkLocked({ userId: 'brand-new-user', ip })).toEqual({ locked: false })
  })

  test('evicts expired and oldest entries when maxKeys is reached', () => {
    let clock = 3_000_000
    const guard = createDeviceVerifyAttemptGuard({ now: () => clock, maxKeys: 4 })

    guard.recordFailure({ userId: 'u1', ip: '10.0.0.1' })
    guard.recordFailure({ userId: 'u2', ip: '10.0.0.2' })
    clock += DEVICE_VERIFY_LOCKOUT_MS + 1
    // New writes prune expired entries cleanly without throwing or locking old keys.
    guard.recordFailure({ userId: 'u3', ip: '10.0.0.3' })
    guard.recordFailure({ userId: 'u4', ip: '10.0.0.4' })
    guard.recordFailure({ userId: 'u5', ip: '10.0.0.5' })

    expect(guard.checkLocked({ userId: 'u1', ip: '10.0.0.1' })).toEqual({ locked: false })
    expect(guard.checkLocked({ userId: 'u5', ip: '10.0.0.5' })).toEqual({ locked: false })
  })
})
