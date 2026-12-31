import { createHmac } from 'node:crypto'
import type { Request } from 'express'

import { resolveClientIp } from '../rate-limit'

/**
 * Client address used to tell guests apart. Vercel sets `x-vercel-forwarded-for`
 * itself and drops what the client sent, so it is only trusted there. Any other
 * host goes through Express's `trust proxy` setting.
 */
export function installerIp(req: Request, onVercel: boolean = Boolean(process.env.VERCEL)): string {
  const fromVercel = onVercel ? req.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : undefined
  return fromVercel || resolveClientIp(req)
}

/**
 * Pseudonym of one installer: the account for Pro, the network address for a
 * guest. The UTC month is part of the input, so a key cannot be followed from
 * one month to the next, and the raw address is never stored.
 */
export function installerKey(input: {
  secret: string
  now: Date
  userId: string | null
  ip: string
}): string {
  const month = input.now.toISOString().slice(0, 7)
  const who = input.userId ? `user:${input.userId}` : `ip:${input.ip}`
  return createHmac('sha256', input.secret).update(`installer:${month}:${who}`).digest('hex')
}

/** The key for one request. Production always has the secret (checked at boot). */
export function requestInstallerKey(
  req: Request,
  userId: string | null,
  secret: string | undefined,
  now: Date,
): string {
  return installerKey({ secret: secret ?? 'local-only', now, userId, ip: installerIp(req) })
}
