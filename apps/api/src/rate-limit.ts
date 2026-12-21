import type { NextFunction, Request, RequestHandler, Response } from 'express'

import { sendError } from './errors'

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
  rules?: {
    auth?: RateLimitRule
    device?: RateLimitRule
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
  device: { bucket: 'device', windowMs: 60_000, maxRequests: 20 },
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
  if (path.startsWith('/device/') || path.startsWith('/api/device/')) return rules.device
  if (path.startsWith('/registry/') || path.startsWith('/api/registry/')) return rules.registry
  return rules.default
}

function resolveClientKey(req: Request): string {
  const userId = req.authSession?.user.id
  if (userId) return `user:${userId}`
  const ip = req.ip || req.socket?.remoteAddress || 'unknown'
  return `ip:${ip}`
}

/**
 * In-memory fixed-window rate limiter for single-VM deployments (issue #308).
 * Skips health probes and CORS preflight, sets standard `RateLimit-*` + `Retry-After`
 * headers, and returns the shared `RATE_LIMITED` (429) error envelope.
 */
export function createRateLimiter(options: RateLimiterOptions = {}): RequestHandler {
  const now = options.now ?? Date.now
  const maxKeys = options.maxKeys ?? DEFAULT_MAX_KEYS
  const rules: Required<NonNullable<RateLimiterOptions['rules']>> = {
    auth: options.rules?.auth ?? DEFAULT_RULES.auth,
    device: options.rules?.device ?? DEFAULT_RULES.device,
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

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS' || isHealthPath(req.path)) {
      next()
      return
    }

    const rule = selectRule(req.path, rules)
    const timestamp = now()
    const key = `${rule.bucket}:${resolveClientKey(req)}`

    let entry = store.get(key)
    if (!entry || entry.resetAt <= timestamp) {
      if (!entry && store.size >= maxKeys) {
        pruneExpired(timestamp)
      }
      entry = { count: 0, resetAt: timestamp + rule.windowMs }
      store.set(key, entry)
    }

    entry.count += 1
    const remaining = Math.max(0, rule.maxRequests - entry.count)
    const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - timestamp) / 1000))

    res.setHeader('RateLimit-Limit', String(rule.maxRequests))
    res.setHeader('RateLimit-Remaining', String(remaining))
    res.setHeader('RateLimit-Reset', String(resetSeconds))

    if (entry.count > rule.maxRequests) {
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
}
