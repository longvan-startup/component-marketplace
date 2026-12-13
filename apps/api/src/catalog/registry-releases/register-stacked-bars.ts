import { fileURLToPath } from 'node:url'
import type { Database, NewComponent } from '@marketplace/db'
import { registerRegistryRelease } from './register-registry-release'

export const STACKED_BARS_RELEASE = {
  slug: 'stacked-bars',
  name: 'Stacked Bars',
  description:
    'So sánh tỷ lệ các nhóm dữ liệu qua từng mốc trong một biểu đồ cột. Người xem dùng chuột hoặc bàn phím để đọc từng nhóm; dự án truyền dữ liệu thực và chỉnh số cột cùng khoảng cách.',
  category: 'react-component',
  tags: ['chart', 'data', 'interaction'],
  latestVersion: '1.1.0',
  isPublished: true,
  priceAmountMinor: null,
  priceCurrency: null,
  requiresPaymentForUpdate: false,
  accessTier: 'free',
  authorId: null,
} satisfies NewComponent

/** Files of the 1.0.0 release, seeded by migration 0009. */
export const STACKED_BARS_FILES = [
  'LICENSE.txt',
  'README.md',
  'stacked-bars.css',
  'stacked-bars-data.ts',
  'stacked-bars.tsx',
]

/** Files of the latest release (1.1.0, migration 0013): 1.0.0 plus the split-out plot. */
export const STACKED_BARS_LATEST_FILES = [
  ...STACKED_BARS_FILES,
  'stacked-bars-plot.css',
  'stacked-bars-plot.tsx',
]
const REGISTRY_ROOT = fileURLToPath(new URL('../../../registry/', import.meta.url))

export function registerStackedBars(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Stacked Bars',
    component: STACKED_BARS_RELEASE,
    files: STACKED_BARS_LATEST_FILES,
    registryRoot: REGISTRY_ROOT,
  })
}
