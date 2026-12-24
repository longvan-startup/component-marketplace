/** The web's mock catalog, in the same order. Shown in development only. */
import { type CatalogComponent, listResponseSchema } from '@marketplace/shared'

import items from './catalog-fixtures.json'

/** Validated once through the shared Zod schema so fixtures can never drift. */
export const MOBILE_CATALOG_FIXTURES: readonly CatalogComponent[] = listResponseSchema.parse({
  page: 1,
  pageSize: 48,
  total: items.length,
  items,
}).items
