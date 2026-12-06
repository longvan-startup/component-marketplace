import { catalogSlugSchema, type RegistryFile } from '@marketplace/shared'

import { ApiHttpError } from '../errors'
import type { CatalogRow } from './mapper'

export type ShadcnRegistryFileType =
  | 'registry:component'
  | 'registry:style'
  | 'registry:hook'
  | 'registry:lib'

export interface ShadcnRegistryItemFile {
  path: string
  content: string
  type: ShadcnRegistryFileType
}

export interface ShadcnRegistryItem {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json'
  name: string
  type: 'registry:component'
  title: string
  description: string
  version: string
  files: ShadcnRegistryItemFile[]
}

export interface ShadcnRegistryIndexItem {
  name: string
  type: 'registry:component'
  title: string
  description: string
  categories: string[]
}

export interface ShadcnRegistryIndex {
  $schema: 'https://ui.shadcn.com/schema/registry.json'
  name: string
  homepage: string
  items: ShadcnRegistryIndexItem[]
}

/** Parses `/r/:slug.json` parameter, returning validated slug or throwing 404. */
export function parseShadcnSlugJsonParam(rawParam: unknown): string {
  if (typeof rawParam !== 'string' || !rawParam.endsWith('.json')) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  const candidate = rawParam.slice(0, -'.json'.length)
  const parsed = catalogSlugSchema.safeParse(candidate)
  if (!parsed.success) {
    throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
  }
  return parsed.data
}

/** Maps a repository-relative registry file path to a shadcn registry file type. */
export function mapShadcnFileType(filePath: string): ShadcnRegistryFileType {
  const lower = filePath.toLowerCase()
  const filename = lower.split('/').at(-1) ?? lower
  if (lower.endsWith('.css') || lower.endsWith('.scss') || lower.endsWith('.sass')) {
    return 'registry:style'
  }
  if (filename.startsWith('use-') || lower.includes('/hooks/')) {
    return 'registry:hook'
  }
  if (lower.endsWith('.ts') || lower.endsWith('.js') || lower.endsWith('.mjs')) {
    return 'registry:lib'
  }
  return 'registry:component'
}

/** Adapts verified registry release files into the shadcn `registry-item.json` schema. */
export function toShadcnRegistryItem(input: {
  slug: string
  name: string
  description: string | null
  version: string
  files: RegistryFile[]
}): ShadcnRegistryItem {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: input.slug,
    type: 'registry:component',
    title: input.name,
    description: input.description ?? input.name,
    version: input.version,
    files: input.files.map((file) => ({
      path: file.path,
      content: file.content,
      type: mapShadcnFileType(file.path),
    })),
  }
}

/** Adapts published catalog items into the shadcn `registry.json` index schema. */
export function toShadcnRegistryIndex(rows: CatalogRow[]): ShadcnRegistryIndex {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'luva',
    homepage: 'https://github.com/longvan-startup/component-marketplace',
    items: rows.map((row) => ({
      name: row.slug,
      type: 'registry:component',
      title: row.name,
      description: row.description ?? row.name,
      categories: [row.category, ...row.tags],
    })),
  }
}
