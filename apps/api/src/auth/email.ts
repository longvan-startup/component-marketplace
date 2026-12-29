import type { ApiEnv } from '../env'
import { type AuthEmailKind, BRAND_NAME, emailLocale } from './email-copy'
import { type EmailUser, renderAuthEmail, type renderEmail } from './email-template'

export { AUTH_LINK_TTL_MINUTES } from './email-copy'

type AuthEmailInput = {
  kind: AuthEmailKind
  user: EmailUser
  url: string
  /** The request that asked for the email. Its cookie carries the web language. */
  request?: Request
}

type ResendEmail = {
  from: string
  to: string[]
  subject: string
  html: string
  text: string
  /* the artwork, referenced from the HTML as cid:<content_id> */
  attachments: { filename: string; content: string; content_id: string }[]
}

export type EmailEnvironment = Pick<ApiEnv, 'NODE_ENV' | 'RESEND_API_KEY' | 'AUTH_EMAIL_FROM'>

const RESEND_REQUEST_TIMEOUT_MS = 10_000
const SAFE_NETWORK_ERROR_CODES = new Set([
  'CERT_HAS_EXPIRED',
  'EAI_AGAIN',
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EPIPE',
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_SOCKET',
])

function safeNetworkErrorName(error: unknown): string {
  if (error instanceof TypeError) return 'TypeError'
  if (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name)) {
    return error.name
  }
  return error instanceof Error ? 'Error' : 'unknown'
}

function safeNetworkErrorCode(error: unknown): string | undefined {
  if (!(error instanceof Error) || typeof error.cause !== 'object' || error.cause === null) {
    return undefined
  }

  const code = 'code' in error.cause ? error.cause.code : undefined
  return typeof code === 'string' && SAFE_NETWORK_ERROR_CODES.has(code) ? code : undefined
}

/** Sends one rendered email through Resend.
 * @param env Resend credentials.
 * @param fetchImpl HTTP transport, injectable for tests.
 * @param kind Names the email in the logs, which carry nothing about the recipient.
 * @throws When delivery is not configured or fails.
 */
export async function deliverEmail(
  env: EmailEnvironment,
  fetchImpl: typeof fetch,
  kind: string,
  to: string,
  content: ReturnType<typeof renderEmail>,
): Promise<void> {
  const apiKey = env.RESEND_API_KEY
  const fromAddress = env.AUTH_EMAIL_FROM
  if (!apiKey || !fromAddress) {
    throw new Error('Email delivery is not configured')
  }

  const payload: ResendEmail = {
    from: `${BRAND_NAME} <${fromAddress}>`,
    to: [to],
    ...content,
  }

  let response: Response
  try {
    response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(RESEND_REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    const errorName = safeNetworkErrorName(error)
    const errorCode = safeNetworkErrorCode(error)
    console.error('[auth-email] Resend request failed', {
      kind,
      errorName,
      ...(errorCode ? { errorCode } : {}),
    })
    // Keep provider response text, credentials, and tokenized links out of
    // Better Auth's error logs and the HTTP response.
    throw new Error('Email delivery failed')
  }

  if (!response.ok) {
    console.error('[auth-email] Resend rejected email', { kind, status: response.status })
    // Keep provider response text, credentials, and tokenized links out of
    // Better Auth's error logs and the HTTP response.
    throw new Error('Email delivery failed')
  }
}

/** Creates the mail callback used by Better Auth for verification and reset links.
 * @param env Runtime mode and optional Resend credentials.
 * @param fetchImpl HTTP transport, injectable for tests.
 * @returns An async sender that logs links outside production and uses Resend in production.
 */
export function createAuthEmailSender(
  env: EmailEnvironment,
  fetchImpl: typeof fetch = fetch,
): (input: AuthEmailInput) => Promise<void> {
  return async ({ kind, user, url, request }) => {
    if (env.NODE_ENV !== 'production') {
      const label = kind === 'verification' ? 'verification' : 'password reset'
      console.log(`[dev] ${label} link for ${user.email}: ${url}`)
      return
    }

    const locale = emailLocale(request?.headers.get('cookie'))
    const content = renderAuthEmail({ kind, user, url, locale })
    await deliverEmail(env, fetchImpl, kind, user.email, content)
  }
}
