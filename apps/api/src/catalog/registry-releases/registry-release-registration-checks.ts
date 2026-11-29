import type { Component, NewComponent } from '@marketplace/db'
import type { RegistryReleaseFileRecord } from '../registry'

export type RegistryComponent = NewComponent &
  Required<
    Pick<
      NewComponent,
      | 'slug'
      | 'name'
      | 'description'
      | 'category'
      | 'tags'
      | 'latestVersion'
      | 'isPublished'
      | 'priceAmountMinor'
      | 'priceCurrency'
      | 'requiresPaymentForUpdate'
      | 'accessTier'
      | 'authorId'
    >
  >

type RegistrationMetadata = Pick<
  Component,
  | 'name'
  | 'description'
  | 'category'
  | 'tags'
  | 'latestVersion'
  | 'isPublished'
  | 'priceAmountMinor'
  | 'priceCurrency'
  | 'requiresPaymentForUpdate'
  | 'accessTier'
  | 'authorId'
>

export function metadataFrom(component: RegistryComponent): RegistrationMetadata {
  return {
    name: component.name,
    description: component.description,
    category: component.category,
    tags: component.tags,
    latestVersion: component.latestVersion,
    isPublished: component.isPublished,
    priceAmountMinor: component.priceAmountMinor,
    priceCurrency: component.priceCurrency,
    requiresPaymentForUpdate: component.requiresPaymentForUpdate,
    accessTier: component.accessTier,
    authorId: component.authorId,
  }
}

export function metadataConflictFields(
  existing: RegistrationMetadata,
  expected: RegistrationMetadata,
): string[] {
  const conflicts: string[] = []
  if (existing.name !== expected.name) conflicts.push('name')
  if (existing.description !== expected.description) conflicts.push('description')
  if (existing.category !== expected.category) conflicts.push('category')
  if (
    existing.tags.length !== expected.tags.length ||
    existing.tags.some((tag, index) => tag !== expected.tags[index])
  ) {
    conflicts.push('tags')
  }
  if (existing.latestVersion !== expected.latestVersion) conflicts.push('latestVersion')
  if (existing.isPublished !== expected.isPublished) conflicts.push('isPublished')
  if (existing.priceAmountMinor !== expected.priceAmountMinor) conflicts.push('priceAmountMinor')
  if (existing.priceCurrency !== expected.priceCurrency) conflicts.push('priceCurrency')
  if (existing.requiresPaymentForUpdate !== expected.requiresPaymentForUpdate) {
    conflicts.push('requiresPaymentForUpdate')
  }
  if (existing.accessTier !== expected.accessTier) conflicts.push('accessTier')
  if (existing.authorId !== expected.authorId) conflicts.push('authorId')
  return conflicts
}

export function fileConflictFields(
  expected: RegistryReleaseFileRecord[],
  registered: RegistryReleaseFileRecord[],
): string[] {
  const expectedByPath = new Map(expected.map((file) => [file.path, file.checksumSha256]))
  const registeredByPath = new Map(registered.map((file) => [file.path, file.checksumSha256]))
  const conflicts: string[] = []
  for (const file of expected) {
    const checksum = registeredByPath.get(file.path)
    if (checksum === undefined) conflicts.push(`missing file ${file.path}`)
    else if (checksum !== file.checksumSha256) conflicts.push(`checksum mismatch for ${file.path}`)
  }
  for (const file of registered) {
    if (!expectedByPath.has(file.path)) conflicts.push(`unexpected file ${file.path}`)
  }
  return conflicts
}
