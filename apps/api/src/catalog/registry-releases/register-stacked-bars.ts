import { fileURLToPath } from 'node:url'
import type { Database, NewComponent } from '@marketplace/db'
import { registerRegistryRelease } from './register-registry-release'

export const STACKED_BARS_RELEASE = {
  slug: 'stacked-bars',
  name: 'Stacked Bars',
  description:
    'Biểu đồ cột chồng hỗ trợ xem tỷ lệ từng nhóm bằng chuột hoặc bàn phím, với số cột và khoảng cách có thể điều chỉnh trong popup.',
  category: 'react-component',
  tags: ['chart', 'data', 'interaction'],
  latestVersion: '1.0.0',
  isPublished: true,
  priceAmountMinor: null,
  priceCurrency: null,
  requiresPaymentForUpdate: false,
  accessTier: 'free',
  authorId: null,
} satisfies NewComponent

const FILES = [
  'LICENSE.txt',
  'README.md',
  'stacked-bars.css',
  'stacked-bars-data.ts',
  'stacked-bars.tsx',
]
const REGISTRY_ROOT = fileURLToPath(new URL('../../../registry/', import.meta.url))

export function registerStackedBars(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Stacked Bars',
    component: STACKED_BARS_RELEASE,
    files: FILES,
    registryRoot: REGISTRY_ROOT,
  })
}
