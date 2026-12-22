import {
  type AuthUser,
  getSessionResponseSchema,
  signInEmailRequestSchema,
  signInEmailResponseSchema,
  signOutResponseSchema,
} from '@marketplace/shared'

export interface SignInResult {
  token: string
  user: AuthUser
}

export async function signInWithEmail(
  apiBaseUrl: string,
  credentials: { email: string; password: string },
  fetchImpl: typeof fetch = fetch,
): Promise<SignInResult> {
  const body = signInEmailRequestSchema.parse(credentials)
  const response = await fetchImpl(`${apiBaseUrl}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('INVALID_CREDENTIALS')
  }
  if (!response.ok) {
    throw new Error(`AUTH_HTTP_${response.status}`)
  }
  const parsed = signInEmailResponseSchema.parse(await response.json())
  return { token: parsed.token, user: parsed.user }
}

export async function fetchSessionUser(
  apiBaseUrl: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AuthUser | null> {
  const response = await fetchImpl(`${apiBaseUrl}/api/auth/get-session`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  if (!response.ok) return null
  const parsed = getSessionResponseSchema.parse(await response.json())
  return parsed?.user ?? null
}

export async function signOutFromApi(
  apiBaseUrl: string,
  token: string | null,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!token) return true
  const response = await fetchImpl(`${apiBaseUrl}/api/auth/sign-out`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  if (!response.ok) return false
  return signOutResponseSchema.parse(await response.json()).success
}

export interface ApiHealthResult {
  ok: boolean
  latencyMs: number
  status?: number
}

export async function pingApiHealth(
  apiBaseUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ApiHealthResult> {
  const started = Date.now()
  try {
    const response = await fetchImpl(`${apiBaseUrl}/health`, {
      headers: { Accept: 'application/json' },
    })
    return {
      ok: response.ok,
      latencyMs: Math.max(1, Date.now() - started),
      status: response.status,
    }
  } catch {
    return {
      ok: false,
      latencyMs: Math.max(1, Date.now() - started),
    }
  }
}
