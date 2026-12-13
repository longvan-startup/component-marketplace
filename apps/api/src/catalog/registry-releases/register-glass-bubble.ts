import { fileURLToPath } from 'node:url'
import type { Database, NewComponent } from '@marketplace/db'
import { registerRegistryRelease } from './register-registry-release'

export const GLASS_BUBBLE_RELEASE = {
  slug: 'glass-bubble',
  name: 'Glass Bubble',
  description:
    'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
  category: 'animation',
  tags: ['glass', 'refraction', 'interaction'],
  latestVersion: '1.1.0',
  isPublished: true,
  priceAmountMinor: 0,
  priceCurrency: 'VND',
  requiresPaymentForUpdate: false,
  accessTier: 'pro',
  authorId: null,
} satisfies NewComponent

/** Files of the 1.0.0 release, seeded by migration 0009. */
export const GLASS_BUBBLE_FILES = [
  'LICENSE.txt',
  'README.md',
  'THIRD_PARTY.md',
  'glass-bubble.css',
  'glass-bubble.tsx',
  'use-glass-bubble-position.ts',
]

/** Files of the latest release (1.1.0, migration 0012): 1.0.0 plus the lens map. */
export const GLASS_BUBBLE_LATEST_FILES = [...GLASS_BUBBLE_FILES, 'glass-lens-map.ts']

const REGISTRY_ROOT = fileURLToPath(new URL('../../../registry/', import.meta.url))

export function registerGlassBubble(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Glass Bubble',
    component: GLASS_BUBBLE_RELEASE,
    files: GLASS_BUBBLE_LATEST_FILES,
    registryRoot: REGISTRY_ROOT,
  })
}
