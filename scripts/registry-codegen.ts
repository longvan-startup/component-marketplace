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
export const GENERATED_LABELS_REL = 'apps/web/i18n/messages/craft/generated-labels.ts'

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

async function loadCodegenEntries(root: string) {
  const manifestPath = resolve(root, 'packages/registry/registry.json')
  const items = registryManifestSchema.parse(JSON.parse(await readFile(manifestPath, 'utf8')))

  const webEntries: CodegenWebEntry[] = []
  for (const item of items) {
    const metaPath = resolve(root, 'packages/registry/src', item.slug, 'meta.json')
    if (!existsSync(metaPath)) continue
    const meta = registryWebMetaSchema.parse(JSON.parse(await readFile(metaPath, 'utf8')))
    webEntries.push({ item, meta })
  }
  return { items, webEntries }
}

/** Generates deterministic TypeScript source for `apps/web/i18n/messages/craft/generated-labels.ts`. */
export async function generateRegistryLabelsContent(root = process.cwd()): Promise<string> {
  const { webEntries } = await loadCodegenEntries(root)
  const labelsMap = Object.fromEntries(
    webEntries.filter(({ meta }) => meta.labels).map(({ item, meta }) => [item.slug, meta.labels]),
  )
  const metaObject = Object.fromEntries(
    webEntries.map(({ item, meta }) => {
      const { labels: _labels, contract: _contract, ...restMeta } = meta
      return [
        item.slug,
        {
          name: item.name,
          category: item.category,
          accessTier: item.accessTier,
          tags: item.tags,
          latestVersion: item.latestVersion,
          ...restMeta,
        },
      ]
    }),
  )
  return [
    '// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`',
    "import type { RegistryWebMeta } from '@marketplace/registry'",
    '',
    'export interface GeneratedWebMetaEntry extends Omit<RegistryWebMeta, "labels"> {',
    '  name: string',
    "  category: 'animation' | 'react-component' | 'tool'",
    "  accessTier: 'free' | 'pro'",
    '  tags: string[]',
    '  latestVersion: string',
    '}',
    '',
    `export const GENERATED_CRAFT_LABELS: Record<string, { vi: Record<string, string>; en: Record<string, string> }> = ${JSON.stringify(labelsMap, null, 2)}`,
    '',
    `export const GENERATED_WEB_META: Record<string, GeneratedWebMetaEntry> = ${JSON.stringify(metaObject, null, 2)}`,
    '',
  ].join('\n')
}

/** Generates deterministic TypeScript source for `apps/web/features/craft/generated/registry-index.ts`. */
export async function generateRegistryIndexContent(root = process.cwd()): Promise<string> {
  const { items, webEntries } = await loadCodegenEntries(root)

  const slugsLiteral = items.map((item) => `  '${item.slug}',`).join('\n')

  const runtimeEntries = webEntries
    .map(({ item, meta }) => {
      const importPath = `@marketplace/registry/components/${item.slug}/${stripExtension(item.entry)}`
      const defaults = JSON.stringify(defaultPropsFromMeta(meta))
      const extraLines: string[] = []
      if (meta.autoplay) {
        extraLines.push(`    autoplay: ${JSON.stringify(meta.autoplay)},`)
      }
      if (meta.frame) {
        extraLines.push(`    frame: ${JSON.stringify(meta.frame)},`)
      }
      if (meta.labels) {
        extraLines.push(`    labels: GENERATED_CRAFT_LABELS['${item.slug}'],`)
      }
      return [
        `  '${item.slug}': {`,
        `    loader: () => import('${importPath}').then((mod) => mod.${item.exportName} as ComponentType<Record<string, unknown>>),`,
        `    defaultProps: ${defaults},`,
        ...extraLines,
        '  },',
      ].join('\n')
    })
    .join('\n')

  return [
    '// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`',
    "import type { ComponentType } from 'react'",
    "import { GENERATED_CRAFT_LABELS, GENERATED_WEB_META, type GeneratedWebMetaEntry } from '../../../i18n/messages/craft/generated-labels'",
    '',
    'export { GENERATED_WEB_META, type GeneratedWebMetaEntry }',
    '',
    'export interface GeneratedRuntimeEntry {',
    '  loader: () => Promise<ComponentType<Record<string, unknown>>>',
    '  defaultProps: Record<string, number | string>',
    '  autoplay?: { everyMs: number }',
    "  frame?: { maxWidth: 'lg' | 'xl' | '2xl' }",
    '  labels?: { vi: Record<string, string>; en: Record<string, string> }',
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
  ].join('\n')
}

/** Writes the generated registry index and localized labels, then formats via Biome if present. */
export async function writeRegistryIndex(root = process.cwd()): Promise<string> {
  const outPath = resolve(root, GENERATED_FILE_REL)
  const labelsPath = resolve(root, GENERATED_LABELS_REL)
  await mkdir(dirname(outPath), { recursive: true })
  await mkdir(dirname(labelsPath), { recursive: true })
  await writeFile(labelsPath, await generateRegistryLabelsContent(root), 'utf8')
  await writeFile(outPath, await generateRegistryIndexContent(root), 'utf8')

  const biomeBin = resolve(root, 'node_modules/.bin/biome')
  if (existsSync(biomeBin)) {
    const proc = Bun.spawn([biomeBin, 'check', '--write', outPath, labelsPath], {
      cwd: root,
      stdout: 'ignore',
      stderr: 'ignore',
    })
    await proc.exited
  }
  return outPath
}

if (import.meta.main) {
  const outPath = await writeRegistryIndex()
  console.log(`PASS: Generated ${join(outPath)}`)
}
