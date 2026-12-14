import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import {
  type RegistryManifestItem,
  type RegistryWebMeta,
  registryManifestSchema,
  registryWebMetaSchema,
} from '@marketplace/registry'

export const GENERATED_FILE_REL = 'apps/web/features/craft/generated/registry-index.ts'

function stripExtension(entryPath: string): string {
  return entryPath.replace(/\.(tsx|ts|jsx|js)$/, '')
}

function defaultPropsFromMeta(meta: RegistryWebMeta): Record<string, number | string> {
  return Object.fromEntries(meta.knobs.map((knob) => [knob.key, knob.default]))
}

export interface CodegenWebEntry {
  item: RegistryManifestItem
  meta: RegistryWebMeta
}

/** Generates deterministic TypeScript source for `apps/web/features/craft/generated/registry-index.ts`. */
export async function generateRegistryIndexContent(root = process.cwd()): Promise<string> {
  const manifestPath = resolve(root, 'packages/registry/registry.json')
  const items = registryManifestSchema.parse(JSON.parse(await readFile(manifestPath, 'utf8')))

  const webEntries: CodegenWebEntry[] = []
  for (const item of items) {
    const metaPath = resolve(root, 'packages/registry/src', item.slug, 'meta.json')
    if (!existsSync(metaPath)) continue
    const meta = registryWebMetaSchema.parse(JSON.parse(await readFile(metaPath, 'utf8')))
    webEntries.push({ item, meta })
  }

  const slugsLiteral = items.map((item) => `  '${item.slug}',`).join('\n')

  const runtimeEntries = webEntries
    .map(({ item, meta }) => {
      const importPath = `@marketplace/registry/components/${item.slug}/${stripExtension(item.entry)}`
      const defaults = JSON.stringify(defaultPropsFromMeta(meta))
      return [
        `  '${item.slug}': {`,
        `    loader: () => import('${importPath}').then((mod) => mod.${item.exportName} as ComponentType<Record<string, unknown>>),`,
        `    defaultProps: ${defaults},`,
        '  },',
      ].join('\n')
    })
    .join('\n')

  const metaObject = Object.fromEntries(
    webEntries.map(({ item, meta }) => [
      item.slug,
      {
        name: item.name,
        category: item.category,
        accessTier: item.accessTier,
        tags: item.tags,
        latestVersion: item.latestVersion,
        ...meta,
      },
    ]),
  )

  return [
    '// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`',
    "import type { RegistryWebMeta } from '@marketplace/registry'",
    "import type { ComponentType } from 'react'",
    '',
    'export interface GeneratedRuntimeEntry {',
    '  loader: () => Promise<ComponentType<Record<string, unknown>>>',
    '  defaultProps: Record<string, number | string>',
    '}',
    '',
    'export interface GeneratedWebMetaEntry extends RegistryWebMeta {',
    '  name: string',
    "  category: 'animation' | 'react-component' | 'tool'",
    "  accessTier: 'free' | 'pro'",
    '  tags: string[]',
    '  latestVersion: string',
    '}',
    '',
    'export const GENERATED_REGISTRY_SLUGS = [',
    slugsLiteral,
    '] as const',
    '',
    ...(runtimeEntries
      ? [
          'export const GENERATED_CRAFT_RUNTIME: Record<string, GeneratedRuntimeEntry> = {',
          runtimeEntries,
          '}',
        ]
      : ['export const GENERATED_CRAFT_RUNTIME: Record<string, GeneratedRuntimeEntry> = {}']),
    '',
    `export const GENERATED_WEB_META: Record<string, GeneratedWebMetaEntry> = ${JSON.stringify(metaObject, null, 2)}`,
    '',
  ].join('\n')
}

/** Writes the generated registry index to `apps/web/features/craft/generated/registry-index.ts`. */
export async function writeRegistryIndex(root = process.cwd()): Promise<string> {
  const outPath = resolve(root, GENERATED_FILE_REL)
  const content = await generateRegistryIndexContent(root)
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, content, 'utf8')
  return outPath
}

if (import.meta.main) {
  const outPath = await writeRegistryIndex()
  console.log(`PASS: Generated ${join(outPath)}`)
}
