/**
 * apps/api — central error primitives (issue #29 §B).
 *
 * Mọi response lỗi ngoài `/api/auth/*` đi qua ENVELOPE của `apiErrorSchema`
 * (`@marketplace/shared`). Better Auth giữ nguyên response/error contract của
 * nó để frontend có thể ánh xạ lỗi auth mà không phải đoán.
 *
 * API endpoint khác NÉN lỗi bằng `ApiHttpError`. Lỗi khác (không kiểm soát)
 * trở thành 500 INTERNAL_ERROR + được log phía
 * máy chủ — không bao giờ lộ chi tiết cho client.
 */

import { type ApiError, apiErrorSchema } from '@marketplace/shared'
import type { NextFunction, Request, Response } from 'express'

import { formatSafeLogError } from './log-redact'
import { getRequestId } from './request-id'

/** Lỗi "bị ném có ý đồ" từ các tầng ứng dụng (route/service/db). */
export class ApiHttpError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: string[]
  readonly expose: boolean

  constructor(status: number, code: string, message: string, details?: string[]) {
    super(message)
    this.name = 'ApiHttpError'
    this.status = status
    this.code = code
    this.details = details
    // expose=false: message chỉ có ý nghĩa nội bộ (log) — client nhận generic.
    this.expose = false
  }
}

/** LỆNH XUỐNG: mọi error response đi ra client đều qua HÀM NÀY duy nhất. */
export function sendError(res: Response, error: ApiError): void {
  // Runtime check theo hợp đồng: shape sai = lỗi lập trình rõ ràng (nén ngay
  // tại chỗ thay vì để shape drift trôi qua tests/frontend).
  const parsed = apiErrorSchema.safeParse(error)
  if (!parsed.success) {
    throw new TypeError(
      `Internal error shape violated contract: ${parsed.error.issues.length} issue(s)`,
    )
  }
  res.status(parsed.data.status).json(parsed.data)
}

/** Middleware 404 — path không match route nào, trả theo cùng envelope. */
export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, { code: 'NOT_FOUND', message: 'Route not found', status: 404 })
}

/**
 * Error middleware cuối — xử lý ApiHttpError, JSON body parse lỗi (SyntaxError
 * với err.status = 400 từ express.json()) và mọi lỗi chưa biết.
 * Client nhận message generic; chi tiết chỉ nằm ở log server.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // express.json() body-parse văng SyntaxError với err.status = 400.
  const malformed =
    error instanceof SyntaxError &&
    typeof (error as unknown as { status?: unknown }).status === 'number' &&
    (error as unknown as { status: number }).status === 400

  const hasHttpStatus = typeof (error as unknown as { status?: unknown })?.status === 'number'
  let responseStatus = 500

  if (error instanceof ApiHttpError) {
    responseStatus = error.status
    sendError(res, {
      code: error.code,
      message: error.message,
      status: error.status,
      ...(error.details ? { details: error.details } : {}),
    })
  } else if (malformed) {
    responseStatus = 400
    sendError(res, {
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON',
      status: 400,
    })
  } else if (hasHttpStatus) {
    // Express internal status errors (payload too large, ...) — generic message
    const status = (error as unknown as { status: number }).status
    if (status >= 400 && status < 500) {
      responseStatus = status
      sendError(res, { code: 'REQUEST_ERROR', message: 'Request failed validation', status })
    } else {
      sendError(res, { code: 'INTERNAL_ERROR', message: 'Internal server error', status: 500 })
    }
  } else {
    sendError(res, { code: 'INTERNAL_ERROR', message: 'Internal server error', status: 500 })
  }

  // Log server-side duy nhất 1 lần (KHÔNG qua HTTP response).
  // Production: chỉ metadata allowlist; dev/test: message/stack/cause đã redact.
  const requestId = getRequestId(res)
  console.error('[api] request error', {
    ...(requestId ? { requestId } : {}),
    ...formatSafeLogError(error, {
      isProduction: process.env.NODE_ENV === 'production',
      status: responseStatus,
      isApiHttpError: error instanceof ApiHttpError,
      apiErrorCode: error instanceof ApiHttpError ? error.code : undefined,
      isMalformedJson: malformed,
      hasHttpStatus,
    }),
  })
}
