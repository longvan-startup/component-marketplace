const MAX_LOG_MESSAGE_LENGTH = 512
const MAX_LOG_STACK_LENGTH = 2000
const MAX_CAUSE_DEPTH = 2
const SAFE_API_CODE_REGEX = /^[A-Z][A-Z0-9_]{0,63}$/

export type SafeErrorType =
  | 'ApiHttpError'
  | 'SyntaxError'
  | 'HttpStatusError'
  | 'Error'
  | 'UnknownError'

export interface SafeLogErrorPayload {
  handled: boolean
  status: number
  errorType: SafeErrorType
  code?: string
  message?: string
  cause?: string
  stack?: string
}

export interface FormatSafeLogErrorOptions {
  isProduction: boolean
  status: number
  isApiHttpError?: boolean
  apiErrorCode?: string
  isMalformedJson?: boolean
  hasHttpStatus?: boolean
}

function normalizeAndBound(text: string, maxLength: number): string {
  // Collapse CR/LF to prevent forged log lines and strip non-printable control chars.
  let cleaned = ''
  for (const ch of text) {
    const code = ch.codePointAt(0)
    if (code === undefined) continue
    if (ch === '\r' || ch === '\n' || ch === '\t') {
      cleaned += ' '
    } else if ((code >= 0x20 && code !== 0x7f) || code > 0x7f) {
      cleaned += ch
    }
  }
  const singleLine = cleaned.replace(/ {2,}/g, ' ').trim()
  if (singleLine.length <= maxLength) {
    return singleLine
  }
  return `${singleLine.slice(0, maxLength)}...[truncated]`
}

/**
 * Redacts common secret patterns (PostgreSQL URLs, Bearer tokens, PATs, Resend
 * keys, sensitive query/JSON/KV pairs), normalizes CR/LF, and bounds length.
 * Intended for development/test diagnostics only; production logs omit raw text.
 */
export function redactSecrets(input: string, maxLength: number = MAX_LOG_MESSAGE_LENGTH): string {
  const redacted = input
    .replace(/(postgres(?:ql)?:\/\/)[^\s/@:]+:[^\s/@]+@/gi, '$1[REDACTED]@')
    .replace(/\b(Bearer)\s+[A-Za-z0-9._~+/=-]+/gi, '$1 [REDACTED]')
    .replace(/\bcmp_pat_[0-9a-fA-F]+\b/g, 'cmp_pat_[REDACTED]')
    .replace(/\bre_[A-Za-z0-9_]{8,}\b/g, 're_[REDACTED]')
    .replace(
      /([?&](?:token|secret|password|passwd|api_key|apiKey|code|device_code|user_code|access_token)=)[^&\s"']+/gi,
      '$1[REDACTED]',
    )
    .replace(
      /("(?:token|secret|password|passwd|api_key|apiKey|authorization|cookie|set-cookie|device_code|user_code|access_token)"\s*:\s*")[^"]*(")/gi,
      '$1[REDACTED]$2',
    )
    .replace(
      /(\b(?:password|passwd|secret|api_key|apiKey|authorization|token|device_code|user_code|access_token)\s*[:=]\s*)([^\s,;}"']+)/gi,
      '$1[REDACTED]',
    )

  return normalizeAndBound(redacted, maxLength)
}

function resolveErrorType(error: unknown, options: FormatSafeLogErrorOptions): SafeErrorType {
  if (options.isApiHttpError) return 'ApiHttpError'
  if (options.isMalformedJson || error instanceof SyntaxError) return 'SyntaxError'
  if (options.hasHttpStatus) return 'HttpStatusError'
  if (error instanceof Error) return 'Error'
  return 'UnknownError'
}

function formatBoundedCause(rootCause: unknown): string | undefined {
  const parts: string[] = []
  const seen = new WeakSet<object>()
  let current: unknown = rootCause
  let depth = 0

  while (current !== undefined && current !== null && depth < MAX_CAUSE_DEPTH) {
    if (typeof current === 'object') {
      if (seen.has(current)) {
        parts.push('[Circular]')
        break
      }
      seen.add(current)
    }

    if (current instanceof Error) {
      parts.push(redactSecrets(current.message))
      current = current.cause
    } else if (typeof current === 'string') {
      parts.push(redactSecrets(current))
      break
    } else {
      parts.push(`[${typeof current}]`)
      break
    }
    depth += 1
  }

  return parts.length > 0
    ? normalizeAndBound(parts.join(' <- '), MAX_LOG_MESSAGE_LENGTH)
    : undefined
}

function extractSafeDevMessage(error: unknown): string {
  if (error instanceof Error) {
    return redactSecrets(error.message)
  }
  if (typeof error === 'string') {
    return redactSecrets(error)
  }
  if (
    typeof error === 'number' ||
    typeof error === 'boolean' ||
    error === null ||
    error === undefined
  ) {
    return String(error)
  }
  return `[Non-Error thrown: ${typeof error}]`
}

/**
 * Formats an error for server-side logging.
 * - Production: strictly allowlisted metadata (`handled`, `status`, `errorType`,
 *   validated `ApiHttpError.code`). Never logs `message`, `stack`, or `cause`.
 * - Development/Test: adds redacted, CR/LF-normalized, bounded `message`,
 *   controlled `cause`, and `stack`.
 */
export function formatSafeLogError(
  error: unknown,
  options: FormatSafeLogErrorOptions,
): SafeLogErrorPayload {
  const payload: SafeLogErrorPayload = {
    handled: Boolean(options.isApiHttpError),
    status: options.status,
    errorType: resolveErrorType(error, options),
    ...(options.isApiHttpError &&
    typeof options.apiErrorCode === 'string' &&
    SAFE_API_CODE_REGEX.test(options.apiErrorCode)
      ? { code: options.apiErrorCode }
      : {}),
  }

  if (options.isProduction) {
    return payload
  }

  payload.message = extractSafeDevMessage(error)
  if (error instanceof Error) {
    if (error.cause !== undefined) {
      const causeText = formatBoundedCause(error.cause)
      if (causeText) {
        payload.cause = causeText
      }
    }
    if (typeof error.stack === 'string' && error.stack.length > 0) {
      payload.stack = redactSecrets(error.stack, MAX_LOG_STACK_LENGTH)
    }
  }

  return payload
}
