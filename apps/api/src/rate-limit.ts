import type { NextFunction, Request, RequestHandler, Response } from 'express'

import { sendError } from './errors'
import type { RedisHandle } from './infra/redis'

export interface RateLimitRule {
  /** Bucket name included in the rate-limit key so auth/registry/api limits are isolated. */
  bucket: string
  windowMs: number
  maxRequests: number
}

export interface RateLimiterOptions {
  /** Override clock for deterministic tests. */
  now?: () => number
  /** Cap stored keys to bound memory under IP-spoof floods. */
  maxKeys?: number
  /** Optional Redis handle for shared cross-instance rate limiting. Falls back to in-memory on errors. */
  redis?: RedisHandle | undefined
  rules?: {
    auth?: RateLimitRule
    deviceCode?: RateLimitRule
    deviceVerify?: RateLimitRule
    deviceToken?: RateLimitRule
    registry?: RateLimitRule
    default?: RateLimitRule
  }
}

interface WindowEntry {
  count: number
  resetAt: number
}

const DEFAULT_MAX_KEYS = 10_000

const DEFAULT_RULES: Required<NonNullable<RateLimiterOptions['rules']>> = {
  auth: { bucket: 'auth', windowMs: 60_000, maxRequests: 30 },
  deviceCode: { bucket: 'device-code', windowMs: 60_000, maxRequests: 5 },
  deviceVerify: { bucket: 'device-verify-ip', windowMs: 60_000, maxRequests: 15 },
  deviceToken: { bucket: 'device-token', windowMs: 60_000, maxRequests: 90 },
  registry: { bucket: 'registry', windowMs: 60_000, maxRequests: 60 },
  default: { bucket: 'default', windowMs: 60_000, maxRequests: 120 },
}

function isHealthPath(path: string): boolean {
  return (
    path === '/health' ||
    path === '/health/db' ||
    path === '/api/health' ||
    path === '/api/health/db'
  )
}

function selectRule(
  path: string,
  rules: Required<NonNullable<RateLimiterOptions['rules']>>,
): RateLimitRule {
  if (path.startsWith('/api/auth')) return rules.auth
  if (path === '/device/code' || path === '/api/device/code') return rules.deviceCode
  if (path === '/device/verify' || path === '/api/device/verify') return rules.deviceVerify
  if (path === '/device/token' || path === '/api/device/token') return rules.deviceToken
  if (path.startsWith('/registry/') || path.startsWith('/api/registry/')) return rules.registry
  return rules.default
}

/** Resolves the client IP honoring Express's configured `trust proxy` setting. */
export function resolveClientIp(req: Request): string {
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function resolveClientKey(req: Request): string {
  const userId = req.authSession?.user.id
  if (userId) return `user:${userId}`
  return `ip:${resolveClientIp(req)}`
}

/**
 * In-memory fixed-window rate limiter for single-VM deployments (issue #308).
 * Skips health probes and CORS preflight, sets standard `RateLimit-*` + `Retry-After`
 * headers, and returns the shared `RATE_LIMITED` (429) error envelope.
 */
export function createRateLimiter(options: RateLimiterOptions = {}): RequestHandler {
  const now = options.now ?? Date.now
  const maxKeys = options.maxKeys ?? DEFAULT_MAX_KEYS
  const redis = options.redis
  const rules: Required<NonNullable<RateLimiterOptions['rules']>> = {
    auth: options.rules?.auth ?? DEFAULT_RULES.auth,
    deviceCode: options.rules?.deviceCode ?? DEFAULT_RULES.deviceCode,
    deviceVerify: options.rules?.deviceVerify ?? DEFAULT_RULES.deviceVerify,
    deviceToken: options.rules?.deviceToken ?? DEFAULT_RULES.deviceToken,
    registry: options.rules?.registry ?? DEFAULT_RULES.registry,
    default: options.rules?.default ?? DEFAULT_RULES.default,
  }
  const store = new Map<string, WindowEntry>()

  const pruneExpired = (timestamp: number) => {
    for (const [key, entry] of store) {
      if (entry.resetAt <= timestamp) {
        store.delete(key)
      }
    }
    // If still above cap after pruning expired entries, evict oldest insertion.
    while (store.size >= maxKeys) {
      const oldestKey = store.keys().next().value
      if (oldestKey === undefined) break
      store.delete(oldestKey)
    }
  }

  const applyHeadersAndRespond = (
    res: Response,
    next: NextFunction,
    limit: number,
    count: number,
    resetSeconds: number,
  ) => {
    const remaining = Math.max(0, limit - count)
    res.setHeader('RateLimit-Limit', String(limit))
    res.setHeader('RateLimit-Remaining', String(remaining))
    res.setHeader('RateLimit-Reset', String(resetSeconds))

    if (count > limit) {
      res.setHeader('Retry-After', String(resetSeconds))
      sendError(res, {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later',
        status: 429,
      })
      return
    }

    next()
  }

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS' || isHealthPath(req.path)) {
      next()
      return
    }

    const rule = selectRule(req.path, rules)
    const timestamp = now()
    const key = `${rule.bucket}:${resolveClientKey(req)}`

    const runInMemory = () => {
      let entry = store.get(key)
      if (!entry || entry.resetAt <= timestamp) {
        if (!entry && store.size >= maxKeys) {
          pruneExpired(timestamp)
        }
        entry = { count: 0, resetAt: timestamp + rule.windowMs }
        store.set(key, entry)
      }

      entry.count += 1
      const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - timestamp) / 1000))
      applyHeadersAndRespond(res, next, rule.maxRequests, entry.count, resetSeconds)
    }

    if (!redis) {
      runInMemory()
      return
    }

    const windowSeconds = Math.max(1, Math.ceil(rule.windowMs / 1000))
    redis
      .incrWithExpiry(`cmp:rl:${key}`, windowSeconds)
      .then(({ count, ttlSeconds }) => {
        applyHeadersAndRespond(res, next, rule.maxRequests, count, ttlSeconds)
      })
      .catch(() => {
        // Fail-open to in-memory limiter if Redis is temporarily unavailable.
        runInMemory()
      })
  }
}
