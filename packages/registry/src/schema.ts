import { z } from 'zod'

export const registryCategorySchema = z.enum(['animation', 'react-component', 'tool'])
export const registryAccessTierSchema = z.enum(['free', 'pro'])
export const registrySlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const registryVersionSchema = z.string().regex(/^\d+\.\d+\.\d+$/)
export const sha256HexSchema = z.string().regex(/^[0-9a-f]{64}$/)

/** Single catalog entry in packages/registry/registry.json. */
export const registryManifestItemSchema = z.object({
  slug: registrySlugSchema,
  name: z.string().min(1).max(120),
  description: z.string().max(5000).nullable().default(null),
  category: registryCategorySchema,
  tags: z.array(z.string().max(40)).max(12).default([]),
  accessTier: registryAccessTierSchema,
  latestVersion: registryVersionSchema,
  entry: z.string().min(1),
  exportName: z.string().min(1),
  migration: z.string().min(1).optional(),
  dependencies: z.array(z.string().min(1)).default([]),
  registryDependencies: z.array(z.string().min(1)).default([]),
})

export const registryManifestSchema = z.array(registryManifestItemSchema)

/** Immutable release snapshot metadata emitted alongside versioned files. */
export const releaseSnapshotSchema = z.object({
  slug: registrySlugSchema,
  version: registryVersionSchema,
  dependencies: z.array(z.string().min(1)).default([]),
  registryDependencies: z.array(z.string().min(1)).default([]),
  deprecated: z.string().min(1).optional(),
  files: z.array(
    z.object({
      path: z.string().min(1),
      checksumSha256: sha256HexSchema,
    }),
  ),
})

export type RegistryManifestItem = z.infer<typeof registryManifestItemSchema>
export type ReleaseSnapshot = z.infer<typeof releaseSnapshotSchema>
export * from './contract-meta'
export * from './web-meta'
