export const DEVICE_VERIFY_ACCOUNT_MAX_FAILURES = 5
export const DEVICE_VERIFY_IP_MAX_FAILURES = 15
export const DEVICE_VERIFY_FAILURE_WINDOW_MS = 15 * 60 * 1000
export const DEVICE_VERIFY_LOCKOUT_MS = 15 * 60 * 1000
export const DEFAULT_MAX_GUARD_KEYS = 10_000

export interface DeviceVerifyAttemptGuardOptions {
  /** Override clock for deterministic tests. */
  now?: () => number
  /** Cap stored keys to bound memory under spoof/flood traffic. */
  maxKeys?: number
  accountMaxFailures?: number
  ipMaxFailures?: number
  windowMs?: number
  lockoutMs?: number
}

export type LockCheckResult = { locked: false } | { locked: true; retryAfterSeconds: number }

export interface DeviceVerifyAttemptGuard {
  checkLocked: (subject: { userId: string; ip: string }) => LockCheckResult
  recordFailure: (subject: { userId: string; ip: string }) => LockCheckResult
  recordSuccess: (subject: { userId: string }) => void
}

interface FailureEntry {
  failures: number
  windowResetAt: number
  lockedUntil: number
}

/**
 * In-memory failed-attempt lockout guard for `/device/verify` (issue #358).
 * Tracks consecutive wrong/expired `user_code` probes per account and per IP
 * for single-VM deployments. Resets on restart and is not shared across instances.
 */
export function createDeviceVerifyAttemptGuard(
  options: DeviceVerifyAttemptGuardOptions = {},
): DeviceVerifyAttemptGuard {
  const now = options.now ?? Date.now
  const maxKeys = options.maxKeys ?? DEFAULT_MAX_GUARD_KEYS
  const accountMaxFailures = options.accountMaxFailures ?? DEVICE_VERIFY_ACCOUNT_MAX_FAILURES
  const ipMaxFailures = options.ipMaxFailures ?? DEVICE_VERIFY_IP_MAX_FAILURES
  const windowMs = options.windowMs ?? DEVICE_VERIFY_FAILURE_WINDOW_MS
  const lockoutMs = options.lockoutMs ?? DEVICE_VERIFY_LOCKOUT_MS
  const store = new Map<string, FailureEntry>()

  const pruneExpired = (timestamp: number) => {
    for (const [key, entry] of store) {
      if (entry.lockedUntil <= timestamp && entry.windowResetAt <= timestamp) {
        store.delete(key)
      }
    }
    while (store.size >= maxKeys) {
      const oldestKey = store.keys().next().value
      if (oldestKey === undefined) break
      store.delete(oldestKey)
    }
  }

  const remainingLockSeconds = (key: string, timestamp: number): number => {
    const entry = store.get(key)
    if (!entry || entry.lockedUntil <= timestamp) return 0
    return Math.max(1, Math.ceil((entry.lockedUntil - timestamp) / 1000))
  }

  const bumpFailure = (key: string, maxFailures: number, timestamp: number): number => {
    let entry = store.get(key)
    if (!entry || (entry.lockedUntil <= timestamp && entry.windowResetAt <= timestamp)) {
      if (!entry && store.size >= maxKeys) {
        pruneExpired(timestamp)
      }
      entry = {
        failures: 0,
        windowResetAt: timestamp + windowMs,
        lockedUntil: 0,
      }
      store.set(key, entry)
    }

    entry.failures += 1
    if (entry.failures >= maxFailures) {
      entry.lockedUntil = timestamp + lockoutMs
      entry.windowResetAt = entry.lockedUntil
      return Math.max(1, Math.ceil(lockoutMs / 1000))
    }

    return entry.lockedUntil > timestamp
      ? Math.max(1, Math.ceil((entry.lockedUntil - timestamp) / 1000))
      : 0
  }

  const checkLocked = ({ userId, ip }: { userId: string; ip: string }): LockCheckResult => {
    const timestamp = now()
    const userLock = remainingLockSeconds(`user:${userId}`, timestamp)
    const ipLock = remainingLockSeconds(`ip:${ip}`, timestamp)
    const retryAfterSeconds = Math.max(userLock, ipLock)
    return retryAfterSeconds > 0 ? { locked: true, retryAfterSeconds } : { locked: false }
  }

  const recordFailure = ({ userId, ip }: { userId: string; ip: string }): LockCheckResult => {
    const timestamp = now()
    const userLock = bumpFailure(`user:${userId}`, accountMaxFailures, timestamp)
    const ipLock = bumpFailure(`ip:${ip}`, ipMaxFailures, timestamp)
    const retryAfterSeconds = Math.max(userLock, ipLock)
    return retryAfterSeconds > 0 ? { locked: true, retryAfterSeconds } : { locked: false }
  }

  const recordSuccess = ({ userId }: { userId: string }): void => {
    // Only reset the account counter; keep IP failures so one legitimate user
    // behind shared NAT cannot clear another attacker's IP lockout progress.
    store.delete(`user:${userId}`)
  }

  return { checkLocked, recordFailure, recordSuccess }
}
