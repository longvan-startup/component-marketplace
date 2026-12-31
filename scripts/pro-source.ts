#!/usr/bin/env bun
import { existsSync } from 'node:fs'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { type RegistryManifestItem, registryManifestSchema } from '@marketplace/registry'
import { writeRegistryIndex } from './registry-codegen'
import { releaseComponent } from './registry-release'
import { readSyncRelease } from './registry-sync'
import { findStaleFiles } from './verify-registry-releases'

const ROOT_DIR = resolve(import.meta.dir, '..')
const PUBLIC_MANIFEST = 'packages/registry/registry.json'
const PUBLIC_SOURCE = 'packages/registry/src'
const PUBLIC_RELEASES = 'apps/api/registry'

/**
 * Pro components whose code was public before Pro source moved to its own
 * repository. Never add a slug here: a new Pro component belongs in luva-pro.
 */
export const PUBLIC_PRO_SLUGS: ReadonlySet<string> = new Set([
  'glass-bubble',
  'vernier-ruler',
  'paper-fold',
  'vinyl-sleeve',
  'split-flap',
  'market-candle-chart',
  'metallic-card',
  'fluid-ink-ribbon',
])

/**
 * Pro components that were public first and now live in luva-pro. People have
 * installed their old versions, so a build without them is refused.
 */
export const MOVED_PRO_SLUGS: ReadonlySet<string> = new Set([
  'rotary-knob',
  'live-order-book',
  'sand-earth-globe',
  'glyph-morph-cube',
  'still-pond-ripple',
  'studio-eq-mixer',
  'pixel-dissolve-reveal',
  'pixel-weather-diorama',
])

async function readManifest(path: string): Promise<RegistryManifestItem[]> {
  return registryManifestSchema.parse(JSON.parse(await readFile(path, 'utf8')))
}

/** Lists the Pro components whose code would leak if this tree were pushed. */
export async function findLeakedProSlugs(root = ROOT_DIR): Promise<string[]> {
  const items = await readManifest(resolve(root, PUBLIC_MANIFEST))
  return items
    .filter((item) => item.accessTier === 'pro' && !PUBLIC_PRO_SLUGS.has(item.slug))
    .map((item) => item.slug)
}

/** Rejects a Pro item that could replace public code or ship without its licence. */
function assertProItem(item: RegistryManifestItem, proDir: string, taken: Set<string>): void {
  if (item.accessTier !== 'pro') throw new Error(`${item.slug}: only Pro components belong here`)
  if (item.migration) throw new Error(`${item.slug}: "migration" is only for older components`)
  if (taken.has(item.slug)) throw new Error(`${item.slug}: this slug is already in the catalog`)
  taken.add(item.slug)
  if (!existsSync(resolve(proDir, 'src', item.slug, 'LICENSE.txt'))) {
    throw new Error(`${item.slug}: LICENSE.txt is missing`)
  }
}

/**
 * Copies the private components into this tree, so the build, the API and the
 * database sync read them like any other component. All checks run before the
 * first write into `root`.
 */
export async function mergeProSource(
  proDir: string,
  root = ROOT_DIR,
  required: ReadonlySet<string> = MOVED_PRO_SLUGS,
): Promise<string[]> {
  const manifestPath = resolve(root, PUBLIC_MANIFEST)
  const publicItems: unknown[] = JSON.parse(await readFile(manifestPath, 'utf8'))
  const proItems = await readManifest(resolve(proDir, 'registry.json'))
  const taken = new Set((await readManifest(manifestPath)).map((item) => item.slug))
  for (const item of proItems) assertProItem(item, proDir, taken)
  const missing = [...required].filter((slug) => !proItems.some((item) => item.slug === slug))
  if (missing.length > 0) throw new Error(`luva-pro no longer has: ${missing.join(', ')}`)

  const staging = await mkdtemp(join(tmpdir(), 'luva-pro-'))
  try {
    for (const item of proItems) {
      await cp(resolve(proDir, 'src', item.slug), join(staging, PUBLIC_SOURCE, item.slug), {
        recursive: true,
      })
      await cp(resolve(proDir, 'releases', item.slug), join(staging, PUBLIC_RELEASES, item.slug), {
        recursive: true,
      })
      await readSyncRelease(staging, item)
      const stale = await findStaleFiles(item, staging)
      if (stale.length > 0) {
        throw new Error(
          `${item.slug}: the source differs from release ${item.latestVersion} (${stale.join(', ')})`,
        )
      }
    }
    if (proItems.length > 0) await cp(staging, root, { recursive: true })
  } finally {
    await rm(staging, { recursive: true, force: true })
  }

  await writeFile(
    manifestPath,
    `${JSON.stringify([...publicItems, ...proItems], null, 2)}\n`,
    'utf8',
  )
  await writeRegistryIndex(root)
  return proItems.map((item) => item.slug)
}

/** Packages a private component into `<proDir>/releases` without touching this tree. */
export async function releaseProComponent(
  proDir: string,
  slug: string,
  version: string,
  root = ROOT_DIR,
) {
  const target = resolve(proDir, 'releases', slug, version)
  if (existsSync(target)) throw new Error(`${slug}@${version} exists; a release never changes`)

  const staging = await mkdtemp(join(tmpdir(), 'luva-pro-'))
  try {
    await cp(resolve(root, PUBLIC_SOURCE, '_shared'), join(staging, PUBLIC_SOURCE, '_shared'), {
      recursive: true,
    })
    await cp(resolve(proDir, 'src', slug), join(staging, PUBLIC_SOURCE, slug), { recursive: true })
    await cp(resolve(proDir, 'registry.json'), join(staging, PUBLIC_MANIFEST))
    const snapshot = await releaseComponent(slug, version, staging)
    await cp(join(staging, PUBLIC_RELEASES, slug, version), target, { recursive: true })
    return snapshot
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}

if (import.meta.main) {
  const [command, proDir, slug, version] = process.argv.slice(2)
  if (command === 'check') {
    const leaked = await findLeakedProSlugs()
    for (const name of leaked) {
      console.error(
        `[ERROR] pro-source: "${name}" is a new Pro component in the public repository. ` +
          'Move it to luva-pro, see docs/PRO_SOURCE.md.',
      )
    }
    if (leaked.length > 0) process.exit(1)
    console.log('[PASS] pro-source: no new Pro component in the public repository.')
  } else if (command === 'merge' && proDir) {
    const slugs = await mergeProSource(resolve(proDir))
    console.log(
      `PASS: Merged ${slugs.length} Pro components${slugs.map((s) => `\n  ${s}`).join('')}`,
    )
  } else if (command === 'release' && proDir && slug && version) {
    const snapshot = await releaseProComponent(resolve(proDir), slug, version)
    console.log(`PASS: Released ${snapshot.slug}@${snapshot.version}`)
  } else {
    console.error('Usage: bun scripts/pro-source.ts check')
    console.error('       bun scripts/pro-source.ts merge <luva-pro dir>')
    console.error('       bun scripts/pro-source.ts release <luva-pro dir> <slug> <version>')
    process.exit(1)
  }
}
