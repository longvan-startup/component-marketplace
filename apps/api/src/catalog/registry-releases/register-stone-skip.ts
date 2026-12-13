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
  latestVersion: '1.1.0',
  isPublished: true,
  priceAmountMinor: null,
  priceCurrency: null,
  requiresPaymentForUpdate: false,
  accessTier: 'free',
  authorId: null,
} satisfies NewComponent

/** Files of the 1.0.0 release, seeded by migration 0009. */
export const STONE_SKIP_FILES = [
  'LICENSE.txt',
  'README.md',
  'THIRD_PARTY.md',
  'stone-skip.css',
  'stone-skip-physics.ts',
  'stone-skip-scene.tsx',
  'stone-skip.tsx',
]

/** Files of the latest release (1.1.0, migration 0013): 1.0.0 plus the scene parts. */
export const STONE_SKIP_LATEST_FILES = [
  ...STONE_SKIP_FILES,
  'stone-skip-backdrop.tsx',
  'stone-skip-config.ts',
  'stone-skip-effects.tsx',
  'stone-skip-hud.tsx',
]
const REGISTRY_ROOT = fileURLToPath(new URL('../../../registry/', import.meta.url))

export function registerStoneSkip(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Stone Skip',
    component: STONE_SKIP_RELEASE,
    files: STONE_SKIP_LATEST_FILES,
    registryRoot: REGISTRY_ROOT,
  })
}
