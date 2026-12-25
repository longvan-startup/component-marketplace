/**
 * apps/api/src/catalog/admin-queries.ts — truy vấn catalog dành cho admin.
 *
 * Tách khỏi queries.ts (chỉ đọc công khai). Các route gọi module này sau
 * `requireRole('admin')`; list query chỉ chọn admin DTO fields, còn write
 * operations trả `CatalogRow` qua `getComponentAnyStatus` để tránh lộ model DB.
 */

import { type DatabaseHandle, schema } from '@marketplace/db'
import type {
  AdminComponentListItem,
  AdminComponentsListQuery,
  CatalogCategory,
  CreateComponentRequest,
  UpdateComponentRequest,
} from '@marketplace/shared'
import { isValidPriceFlagCombo } from '@marketplace/shared'
import { and, asc, count, desc, eq, type SQL, sql } from 'drizzle-orm'

import { ApiHttpError } from '../errors'
import { slugify } from './admin-requests'
import type { CatalogRow } from './mapper'
import { getComponentAnyStatus } from './queries'

const { components } = schema

/** Escapes SQL LIKE wildcards so literal `%`, `_`, and `\` match exactly. */
export function escapeLikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, '\\$&')
}

function buildAdminComponentFilters(request: AdminComponentsListQuery): SQL[] {
  const filters: SQL[] = []
  if (request.published !== undefined) {
    filters.push(eq(components.isPublished, request.published))
  }
  if (request.category !== undefined) {
    filters.push(eq(components.category, request.category))
  }
  if (request.accessTier !== undefined) {
    filters.push(eq(components.accessTier, request.accessTier))
  }
  if (request.q !== undefined && request.q.length > 0) {
    const pattern = `%${escapeLikePattern(request.q)}%`
    filters.push(
      sql`(${components.name} ILIKE ${pattern} ESCAPE '\\' OR ${components.slug} ILIKE ${pattern} ESCAPE '\\' OR ${components.description} ILIKE ${pattern} ESCAPE '\\')`,
    )
  }
  return filters
}

/**
 * Lists only the catalog fields required by the admin table and counts the
 * same filtered dataset in a single query using a window function.
 */
export async function listAdminComponents(
  db: DatabaseHandle,
  request: AdminComponentsListQuery,
): Promise<{ rows: AdminComponentListItem[]; total: number }> {
  const filters = buildAdminComponentFilters(request)
  const where = filters.length > 0 ? and(...filters) : undefined

  const orderBy =
    request.sort === 'name'
      ? [asc(components.name), asc(components.slug)]
      : request.sort === 'popular'
        ? [desc(components.installCount), desc(components.createdAt), asc(components.slug)]
        : request.sort === 'updated'
          ? [desc(components.updatedAt), asc(components.slug)]
          : [desc(components.createdAt), asc(components.slug)]

  const rawRows = await db.db
    .select({
      slug: components.slug,
      name: components.name,
      category: components.category,
      accessTier: components.accessTier,
      isPublished: components.isPublished,
      isDeprecated: components.isDeprecated,
      latestVersion: components.latestVersion,
      installCount: components.installCount,
      totalCount: sql<number>`count(*) over()::int`,
    })
    .from(components)
    .where(where)
    .orderBy(...orderBy)
    .limit(request.pageSize)
    .offset((request.page - 1) * request.pageSize)

  const rows = rawRows.map(({ totalCount: _totalCount, ...row }) => row)
  let total = rawRows[0]?.totalCount ?? 0

  // Window functions return no rows when OFFSET exceeds the matching set.
  if (rawRows.length === 0 && request.page > 1) {
    const countRows = await db.db.select({ value: count() }).from(components).where(where)
    total = Number(countRows[0]?.value ?? 0)
  }

  return { rows, total }
}

/** Postgres unique-violation error code (`unique_violation`). */
function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && (error as { code?: unknown }).code === '23505'
  )
}

async function slugExists(db: DatabaseHandle, slug: string): Promise<boolean> {
  const rows = await db.db
    .select({ slug: components.slug })
    .from(components)
    .where(eq(components.slug, slug))
    .limit(1)
  return rows.length > 0
}

/** Hợp đồng `catalogSlugSchema`: tối đa 80 ký tự. */
const MAX_SLUG_LENGTH = 80

/**
 * Base slug từ `name`, thêm `-2`, `-3`... khi trùng. Mỗi candidate cắt base
 * lại để chừa đúng chỗ cho suffix — base gần sát 80 ký tự + suffix mới vẫn
 * không vượt giới hạn contract (nếu không, insert bị DB check constraint
 * chặn ⇒ 500 thay vì 409/201 gọn gàng). Giới hạn 1000 lần thử để tránh loop
 * vô hạn nếu dữ liệu bất thường — thực tế admin không tạo hàng nghìn
 * component cùng tên.
 */
async function findUniqueSlug(db: DatabaseHandle, name: string): Promise<string> {
  const base = slugify(name)
  let candidate = base
  for (let suffix = 2; suffix <= 1000; suffix++) {
    if (!(await slugExists(db, candidate))) return candidate
    const tail = `-${suffix}`
    candidate = `${base.slice(0, MAX_SLUG_LENGTH - tail.length).replace(/-+$/, '')}${tail}`
  }
  throw new ApiHttpError(409, 'SLUG_GENERATION_FAILED', 'Could not generate a unique slug')
}

function reconstructPrice(row: CatalogRow): { amountMinor: number; currency: string } | null {
  return row.priceAmountMinor === null
    ? null
    : { amountMinor: row.priceAmountMinor, currency: row.priceCurrency as string }
}

/** Tạo draft mới — LUÔN `isPublished=false` bất kể client gửi gì (không có
 * field đó trong `createComponentRequestSchema`). Slug tự sinh, không nhận
 * từ client. Trùng slug giữa lúc check và insert (race hiếm) ⇒ 409. */
export async function insertComponent(
  db: DatabaseHandle,
  input: CreateComponentRequest,
  authorId: string,
): Promise<CatalogRow> {
  const slug = await findUniqueSlug(db, input.name)

  try {
    await db.db.insert(components).values({
      slug,
      name: input.name,
      description: input.description,
      category: input.category,
      tags: input.tags,
      latestVersion: input.latestVersion,
      isPublished: false,
      priceAmountMinor: input.price?.amountMinor ?? null,
      priceCurrency: input.price?.currency ?? null,
      requiresPaymentForUpdate: input.requiresPaymentForUpdate,
      accessTier: input.accessTier,
      authorId,
    })
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiHttpError(409, 'SLUG_CONFLICT', 'A component with this slug already exists')
    }
    throw error
  }

  const row = await getComponentAnyStatus(db, slug)
  if (!row) throw new Error('Component insert succeeded but could not be re-read')
  return row
}

/**
 * Sửa metadata — PATCH semantics. price/requiresPaymentForUpdate merge lên
 * giá trị hiện tại của row TRƯỚC khi check combo, nên client có thể gửi chỉ
 * 1 trong 2 field (ví dụ đổi giá của component đã paid) mà không phải lặp lại
 * field còn lại. Không đổi `isPublished` — đó là hành động riêng.
 */
export async function updateComponent(
  db: DatabaseHandle,
  slug: string,
  patch: UpdateComponentRequest,
): Promise<CatalogRow> {
  const row = await getComponentAnyStatus(db, slug)
  if (!row) throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')

  const mergedPrice = Object.hasOwn(patch, 'price') ? (patch.price ?? null) : reconstructPrice(row)
  const mergedFlag = patch.requiresPaymentForUpdate ?? row.requiresPaymentForUpdate

  if (!isValidPriceFlagCombo(mergedPrice, mergedFlag)) {
    throw new ApiHttpError(
      422,
      'VALIDATION_BODY',
      'A zero price cannot require payment; a positive price must require payment',
    )
  }

  const mergedIsDeprecated = patch.isDeprecated ?? row.isDeprecated ?? false
  if (!mergedIsDeprecated && patch.deprecationMessage != null) {
    throw new ApiHttpError(
      422,
      'VALIDATION_BODY',
      'Deprecation message requires isDeprecated to be true',
    )
  }
  const mergedDeprecationMessage = mergedIsDeprecated
    ? Object.hasOwn(patch, 'deprecationMessage')
      ? (patch.deprecationMessage ?? null)
      : (row.deprecationMessage ?? null)
    : null

  await db.db
    .update(components)
    .set({
      name: patch.name ?? row.name,
      description: Object.hasOwn(patch, 'description') ? patch.description : row.description,
      category: (patch.category ?? row.category) as CatalogCategory,
      tags: patch.tags ?? row.tags,
      latestVersion: patch.latestVersion ?? row.latestVersion,
      priceAmountMinor: mergedPrice?.amountMinor ?? null,
      priceCurrency: mergedPrice?.currency ?? null,
      requiresPaymentForUpdate: mergedFlag,
      accessTier: patch.accessTier ?? row.accessTier,
      isDeprecated: mergedIsDeprecated,
      deprecationMessage: mergedDeprecationMessage,
      updatedAt: new Date(),
    })
    .where(eq(components.slug, slug))

  const updated = await getComponentAnyStatus(db, slug)
  if (!updated) throw new Error('Component update succeeded but could not be re-read')
  return updated
}

/** Publish/unpublish — idempotent: lặp lại hành động đã ở đúng trạng thái là
 * no-op (vẫn 200 với row hiện tại), không phải lỗi. Item không tồn tại ⇒ 404. */
export async function setPublished(
  db: DatabaseHandle,
  slug: string,
  isPublished: boolean,
): Promise<CatalogRow> {
  const row = await getComponentAnyStatus(db, slug)
  if (!row) throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')

  if (row.isPublished !== isPublished) {
    await db.db
      .update(components)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(components.slug, slug))
  }

  const updated = await getComponentAnyStatus(db, slug)
  if (!updated) throw new Error('Component publish-state update succeeded but could not be re-read')
  return updated
}
