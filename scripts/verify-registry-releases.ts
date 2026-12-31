#!/usr/bin/env bun
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { type RegistryManifestItem, registryManifestSchema } from '@marketplace/registry'
import { MOVED_PRO_SLUGS } from './pro-source'
import { readPackagedFiles, toLf } from './registry-release'

const ROOT_DIR = resolve(import.meta.dir, '..')

/**
 * Components that no longer get releases. `fluid-ink-ribbon` is deprecated and production
 * lists 1.0.1, a version without files here, so a new release would bring it back.
 */
const RETIRED_SLUGS: ReadonlySet<string> = new Set(['fluid-ink-ribbon'])

/** Names the files whose source differs from the release that users install. */
export async function findStaleFiles(item: RegistryManifestItem, root: string): Promise<string[]> {
  const releaseDir = resolve(root, 'apps/api/registry', item.slug, item.latestVersion)
  const source = await readPackagedFiles(item, root)
  const released = existsSync(releaseDir)
    ? (await readdir(releaseDir)).filter((name) => name !== 'release.json')
    : []
  const stale: string[] = []
  for (const name of new Set([...source.keys(), ...released])) {
    const copy = released.includes(name)
      ? toLf(await readFile(join(releaseDir, name), 'utf8'))
      : undefined
    if (copy !== source.get(name)) stale.push(name)
  }
  return stale.sort()
}

/**
 * Picks the files of already published versions out of a list of changed or deleted paths.
 * Releases that moved to luva-pro are gone from this repository on purpose.
 */
export function findRewrittenReleases(changedPaths: readonly string[]): string[] {
  return changedPaths.filter((path) => {
    const slug = path.match(/^apps\/api\/registry\/([^/]+)\/\d+\.\d+\.\d+\//)?.[1]
    return slug !== undefined && !MOVED_PRO_SLUGS.has(slug)
  })
}

/** Lists the tracked files that exist at `baseRef` and were changed or deleted since. */
function changedSince(baseRef: string): string[] {
  const diff = Bun.spawnSync(
    ['git', 'diff', '--name-only', '--no-renames', '--diff-filter=MDT', baseRef, 'HEAD'],
    { cwd: ROOT_DIR },
  )
  if (diff.exitCode !== 0) throw new Error(`git diff failed: ${diff.stderr.toString()}`)
  return diff.stdout.toString().split('\n').filter(Boolean)
}

/** Returns one message for each release that is out of date. */
export async function checkRegistryReleases(root = ROOT_DIR): Promise<string[]> {
  const manifest = registryManifestSchema.parse(
    JSON.parse(await readFile(resolve(root, 'packages/registry/registry.json'), 'utf8')),
  )
  const errors: string[] = []
  // Entries with `migration` keep their source in apps/web, not in packages/registry.
  for (const item of manifest.filter((entry) => !entry.migration)) {
    if (RETIRED_SLUGS.has(item.slug)) continue
    const stale = await findStaleFiles(item, root)
    if (stale.length === 0) continue
    errors.push(
      `${item.slug}: the source differs from release ${item.latestVersion} (${stale.join(', ')}). ` +
        `Run "bun run registry:release ${item.slug} <new version>", then set latestVersion in ` +
        'packages/registry/registry.json and run "bun run registry:codegen".',
    )
  }
  return errors
}

if (import.meta.main) {
  const baseRef = process.argv.find((arg) => arg.startsWith('--base='))?.slice('--base='.length)
  const errors = await checkRegistryReleases()
  if (baseRef) {
    for (const path of findRewrittenReleases(changedSince(baseRef))) {
      errors.push(`${path}: a merged release never changes. Restore it and add a new version.`)
    }
  }
  for (const error of errors) console.error(`[ERROR] registry-release: ${error}`)
  if (errors.length > 0) process.exit(1)
  console.log('[PASS] registry-release: every release matches its component source.')
}
