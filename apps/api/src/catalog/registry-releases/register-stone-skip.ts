import { fileURLToPath } from 'node:url'
import type { Database, NewComponent } from '@marketplace/db'
import { registerRegistryRelease } from './register-registry-release'

export const STONE_SKIP_RELEASE = {
  slug: 'stone-skip',
  name: 'Stone Skip',
  description:
    'Biến thao tác kéo-thả thành một mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, còn component tính quỹ đạo, số lần nảy và gợn sóng.',
  category: 'animation',
  tags: ['gesture', 'physics', 'water', 'interaction'],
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
  'THIRD_PARTY.md',
  'stone-skip.css',
  'stone-skip-physics.ts',
  'stone-skip-scene.tsx',
  'stone-skip.tsx',
]
const REGISTRY_ROOT = fileURLToPath(new URL('../../../registry/', import.meta.url))

export function registerStoneSkip(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Stone Skip',
    component: STONE_SKIP_RELEASE,
    files: FILES,
    registryRoot: REGISTRY_ROOT,
  })
}
