import { fileURLToPath } from 'node:url'
import type { Database, NewComponent } from '@marketplace/db'
import { registerRegistryRelease } from './registry-releases/register-registry-release'

export const IMAGE_ACCORDION_RELEASE = {
  slug: 'image-accordion',
  name: 'Image Accordion',
  description:
    'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu lại; truyền URL và alt riêng cho từng mục để dùng nội dung của dự án.',
  category: 'animation',
  tags: ['gallery', 'image', 'interaction', 'responsive'],
  latestVersion: '1.0.0',
  isPublished: true,
  priceAmountMinor: null,
  priceCurrency: null,
  requiresPaymentForUpdate: false,
  accessTier: 'free',
  authorId: null,
} satisfies NewComponent

const FILES = ['LICENSE.txt', 'README.md', 'image-accordion.css', 'image-accordion.tsx']
const REGISTRY_ROOT = fileURLToPath(new URL('../../registry/', import.meta.url))

/** A pre-existing Image Accordion row or ledger differs from the checked-in release. */
export class ImageAccordionRegistrationConflictError extends Error {
  constructor(reason: string) {
    super(`Image Accordion registration conflict: ${reason}`)
    this.name = 'ImageAccordionRegistrationConflictError'
  }
}

export async function registerImageAccordion(db: Database) {
  return registerRegistryRelease(db, {
    displayName: 'Image Accordion',
    component: IMAGE_ACCORDION_RELEASE,
    files: FILES,
    registryRoot: REGISTRY_ROOT,
    conflictError: (reason) => new ImageAccordionRegistrationConflictError(`${reason}.`),
  })
}
