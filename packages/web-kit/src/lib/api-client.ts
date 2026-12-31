/**
 * Typed HTTP client for `apps/web` — the single channel to the backend.
 *
 * Rules encoded here (see apps/web/AGENTS.md + the shared contract proposal):
 * - The web app NEVER imports backend/db code; everything crosses HTTP.
 * - The API base URL differs per runtime, and it is never hardcoded to a
 *   host (localhost included). Resolution order:
 *     · browser (`runtime: 'browser'`)      → NEXT_PUBLIC_API_URL, else the
 *       same-origin `/api` path (the public rewrite into the api service in
 *       the Vercel Services layout — see root vercel.json).
 *     · Next server runtime (`'server'`)    → API_URL_INTERNAL (injected by
 *       the `web` service binding in vercel.json) → NEXT_PUBLIC_API_URL →
 *       same-origin `/api` fallback.
 * - Secrets never go through this client; it only reads non-secret config.
 */

/** Runtime the request is issued from (decides which base URL applies). */
export type ApiRuntime = 'browser' | 'server'

/**
 * Same-origin default when no explicit URL is configured. This matches the
 * public rewrite `/api/(.*)` → api service (`vercel.json`), so a Vercel
 * deployment with zero env config still reaches the api over the public
 * surface. Relative on purpose (browser) — SSR callers get the internal
 * binding URL first.
 */
export const DEFAULT_API_BASE = '/api'

interface BaseUrlConfig {
  publicApiUrl: string | undefined
  internalApiUrl: string | undefined
}

/**
 * Resolve the API base origin for a runtime. Exported for tests + reuse;
 * `apiFetch` calls it automatically.
 */
export function resolveApiBaseUrl(
  runtime: ApiRuntime,
  config: BaseUrlConfig = {
    publicApiUrl: process.env.NEXT_PUBLIC_API_URL,
    internalApiUrl: process.env.API_URL_INTERNAL,
  },
): string {
  if (runtime === 'server' && config.internalApiUrl) return config.internalApiUrl
  return config.publicApiUrl ?? DEFAULT_API_BASE
}

/** Normalized error for every non-2xx response or network failure. */
export class ApiClientError extends Error {
  readonly status: number
  readonly path: string
  /** Machine-readable error code (e.g. Better Auth's `INVALID_TOKEN`), when
   * the response body had one — callers should match on this, never on
   * `.message`, which is human prose and may change wording. */
  readonly code?: string

  constructor(path: string, status: number, message: string, code?: string) {
    super(`request to ${path} failed (${status}): ${message}`)
    this.name = 'ApiClientError'
    this.status = status
    this.path = path
    this.code = code
  }
}

const DEFAULT_TIMEOUT_MS = 10_000

interface FetchJsonOptions {
  /** Explicit runtime override; defaults to server when no DOM exists. */
  runtime?: ApiRuntime
  fetchImpl?: typeof fetch
  timeoutMs?: number
  publicApiUrl?: string
  internalApiUrl?: string
  /** Send the session cookie on a GET (Better Auth `get-session`). Catalog
   * reads leave this unset. */
  credentials?: RequestCredentials
  /** Let Next cache this GET for N seconds. Public catalog reads use it so a
   * repeat visit within the window skips the API round-trip. Unset means no
   * cache, as before. */
  revalidate?: number
  /** Optional correlation ID propagated as `X-Request-Id`. Defaults to a fresh
   * UUID, except on a cached GET (`revalidate`): Next puts request headers in
   * the cache key, so a random ID would make every read miss the cache. The API
   * creates its own ID for those. */
  requestId?: string
}

/** Typed JSON GET with normalized errors. See `apiMutateJson` below for POST. */
export async function apiFetchJson<T>(path: string, options: FetchJsonOptions = {}): Promise<T> {
  const runtime: ApiRuntime =
    options.runtime ?? (typeof window === 'undefined' ? 'server' : 'browser')
  const base = resolveApiBaseUrl(runtime, {
    publicApiUrl: options.publicApiUrl ?? process.env.NEXT_PUBLIC_API_URL,
    internalApiUrl: options.internalApiUrl ?? process.env.API_URL_INTERNAL,
  })
  const url = `${base.replace(/\/$/, '')}${path}`
  const doFetch = options.fetchImpl ?? fetch
  const requestId =
    options.requestId ?? (options.revalidate === undefined ? crypto.randomUUID() : undefined)

  let response: Response
  try {
    response = await doFetch(url, {
      headers: {
        accept: 'application/json',
        ...(requestId ? { 'x-request-id': requestId } : {}),
      },
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      ...(options.revalidate !== undefined
        ? { next: { revalidate: options.revalidate } }
        : { cache: 'no-store' }),
      ...(options.credentials ? { credentials: options.credentials } : {}),
    })
  } catch (error) {
    throw new ApiClientError(path, 0, error instanceof Error ? error.message : 'network error')
  }

  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { code?: unknown } | null
    throw new ApiClientError(
      path,
      response.status,
      response.statusText || 'request failed',
      typeof detail?.code === 'string' ? detail.code : undefined,
    )
  }
  return (await response.json()) as T
}

interface MutateJsonOptions extends FetchJsonOptions {
  /** Forward the HTTP-only session cookie — Better Auth is cookie-based
   * (see apps/api/AUTH.md); every auth call needs this, GET-only catalog
   * reads never do. */
  credentials?: RequestCredentials
  /** `DELETE` sends no body (the token revoke call); `PATCH` edits an admin
   * record; `PUT` toggles idempotent resources; the default is `POST`. */
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'
}

/**
 * Typed JSON POST with normalized errors, for the one case GET can't cover:
 * Better Auth's cookie-session endpoints. Browser-only in practice (auth
 * forms are client islands), but takes `runtime` like `apiFetchJson` for the
 * same base-URL resolution and testability.
 */
export async function apiMutateJson<T>(
  path: string,
  body: unknown,
  options: MutateJsonOptions = {},
): Promise<T> {
  const runtime: ApiRuntime =
    options.runtime ?? (typeof window === 'undefined' ? 'server' : 'browser')
  const base = resolveApiBaseUrl(runtime, {
    publicApiUrl: options.publicApiUrl ?? process.env.NEXT_PUBLIC_API_URL,
    internalApiUrl: options.internalApiUrl ?? process.env.API_URL_INTERNAL,
  })
  const url = `${base.replace(/\/$/, '')}${path}`
  const doFetch = options.fetchImpl ?? fetch

  let response: Response
  try {
    const hasBody = options.method !== 'DELETE' && body !== undefined
    /* a photo goes out as its own bytes, everything else as JSON */
    const file = body instanceof Blob ? body : null
    response = await doFetch(url, {
      method: options.method ?? 'POST',
      headers: {
        accept: 'application/json',
        'x-request-id': options.requestId ?? crypto.randomUUID(),
        ...(hasBody ? { 'content-type': file?.type || 'application/json' } : {}),
      },
      ...(hasBody ? { body: file ?? JSON.stringify(body) } : {}),
      credentials: options.credentials ?? 'include',
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    })
  } catch (error) {
    throw new ApiClientError(path, 0, error instanceof Error ? error.message : 'network error')
  }

  if (!response.ok) {
    // Better Auth keeps its own error shape (apps/api/AUTH.md) — callers
    // read it off the response body themselves rather than through
    // ApiClientError's generic message.
    let detail: unknown
    try {
      detail = await response.json()
    } catch {
      detail = undefined
    }
    const errorBody =
      detail && typeof detail === 'object' ? (detail as Record<string, unknown>) : {}
    throw new ApiClientError(
      path,
      response.status,
      'message' in errorBody ? String(errorBody.message) : response.statusText || 'request failed',
      'code' in errorBody ? String(errorBody.code) : undefined,
    )
  }
  return (await response.json()) as T
}
