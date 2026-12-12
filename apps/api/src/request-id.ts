import type { Response } from 'express'

export const REQUEST_ID_HEADER = 'x-request-id'
const SAFE_REQUEST_ID_REGEX = /^[A-Za-z0-9._:-]{1,64}$/

/**
 * Accepts an incoming `X-Request-Id` only when it matches the safe character
 * and length allowlist; otherwise generates a fresh UUID v4 so forged or
 * oversized headers cannot inject log lines or bloat responses.
 */
export function resolveRequestId(rawHeader: string | string[] | undefined): string {
  const candidate = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader
  if (typeof candidate === 'string') {
    const trimmed = candidate.trim()
    if (SAFE_REQUEST_ID_REGEX.test(trimmed)) {
      return trimmed
    }
  }
  return crypto.randomUUID()
}

export function getRequestId(res: Pick<Response, 'locals'> | undefined): string | undefined {
  const locals = res?.locals as { requestId?: unknown } | undefined
  return typeof locals?.requestId === 'string' && locals.requestId.length > 0
    ? locals.requestId
    : undefined
}
