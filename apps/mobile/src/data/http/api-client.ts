/**
 * JSON calls to the API. The session is the API's own HTTP-only cookie: the
 * platform cookie jar stores it at an email sign-in and sends it back, as a browser
 * does. A Google or GitHub sign-in uses session-cookie.ts instead.
 */
import { followReply, sessionInit } from './session-cookie'

const TIMEOUT_MS = 10_000

/** Any non-2xx reply (`status`, `code` from the body) or a network failure (0). */
export class ApiClientError extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(`request to ${path} failed (${status}): ${message}`)
    this.name = 'ApiClientError'
  }
}

export interface ApiOptions {
  baseUrl: string
  fetchImpl?: typeof fetch
}

/** Better Auth sends {message, code}; the other routes wrap it in {error}. */
function readFailure(body: unknown): { message?: string; code?: string } {
  if (!body || typeof body !== 'object') return {}
  const record = body as Record<string, unknown>
  const source = (
    record.error && typeof record.error === 'object' ? record.error : record
  ) as Record<string, unknown>
  return {
    message: source.message === undefined ? undefined : String(source.message),
    code: source.code === undefined ? undefined : String(source.code),
  }
}

async function send(path: string, init: RequestInit, options: ApiOptions): Promise<unknown> {
  const base = options.baseUrl.replace(/\/$/, '')
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
  const session = sessionInit()
  try {
    const response = await (options.fetchImpl ?? fetch)(`${base}${path}`, {
      ...init,
      credentials: session.credentials,
      signal: abort.signal,
      headers: {
        accept: 'application/json',
        ...session.headers,
        /* a write that carries the cookie must name its origin, a browser always does */
        ...(init.method ? { origin: new URL(base).origin } : {}),
        ...(init.body ? { 'content-type': 'application/json' } : {}),
      },
    })
    followReply(response)
    if (!response.ok) {
      const failure = readFailure(await response.json().catch(() => undefined))
      throw new ApiClientError(
        path,
        response.status,
        failure.message ?? (response.statusText || 'request failed'),
        failure.code,
      )
    }
    return await response.json()
  } catch (error) {
    if (error instanceof ApiClientError) throw error
    throw new ApiClientError(path, 0, error instanceof Error ? error.message : 'network error')
  } finally {
    clearTimeout(timer)
  }
}

export function apiGet(path: string, options: ApiOptions): Promise<unknown> {
  return send(path, {}, options)
}

export function apiMutate(
  path: string,
  body: unknown,
  options: ApiOptions & { method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE' },
): Promise<unknown> {
  const method = options.method ?? 'POST'
  return send(
    path,
    { method, ...(method === 'DELETE' ? {} : { body: JSON.stringify(body) }) },
    options,
  )
}
