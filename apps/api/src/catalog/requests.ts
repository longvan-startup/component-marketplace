/**
 * apps/api/src/catalog/requests.ts — parsing request cho catalog (#31).
 *
 * Tách khỏi routes để unit test được pure (không cần HTTP): mọi input bẩn
 * từ query/param đi SỚM qua hợp đồng `@marketplace/shared` — sai shape ⇒
 * ApiHttpError trước khi chạm DB.
 *
 * Error codes mới: `VALIDATION_QUERY` (422) — chi tiết issue Zod nằm
 * trong `details` (≤20 entry, CHỈ path + message, không bao giờ chứa giá trị
 * query của client — tránh echo junk/xss vào envelope).
 */

import type { CatalogListQuery } from '@marketplace/shared'
import { catalogSlugSchema, catalogVersionSchema, listRequestSchema } from '@marketplace/shared'

import { ApiHttpError } from '../errors'

/** `req.query` có kiểu ParsedQs — cast an toàn chỉ ở biên, parse ngay sau đó. */
export function parseListRequest(query: unknown): CatalogListQuery {
  const parsed = listRequestSchema.safeParse(query)
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.map(String).join('.') : '(root)'
      return `${path}: ${issue.message}`
    })
    throw new ApiHttpError(
      422,
      'VALIDATION_QUERY',
      'Invalid query parameters',
      details.slice(0, 20),
    )
  }
  return parsed.data
}

/**
 * Detail endpoint key bằng SLUG (hợp đồng catalog.ts). Slug không hợp lệ
 * (kể cả UPPER_CASE) = không tồn tại ⇒ 404 chủ động — không bao giờ chuyển
 * chuỗi lạ xuống Drizzle.
 */
export function parseSlugParam(raw: unknown): string {
  const result = catalogSlugSchema.safeParse(raw)
  if (!result.success) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  return result.data
}

/**
 * Optional exact semantic version query (`?version=x.y.z`) for registry pinning (#315).
 * Unspecified returns `undefined` (caller falls back to `latestVersion`).
 */
export function parseRegistryVersionQuery(query: unknown): string | undefined {
  if (typeof query !== 'object' || query === null || !('version' in query)) {
    return undefined
  }
  const rawVersion = (query as { version?: unknown }).version
  if (rawVersion === undefined) {
    return undefined
  }
  const result = catalogVersionSchema.safeParse(rawVersion)
  if (!result.success) {
    const details = result.error.issues.map((issue) => `version: ${issue.message}`)
    throw new ApiHttpError(422, 'VALIDATION_QUERY', 'Invalid query parameters', details.slice(0, 5))
  }
  return result.data
}
