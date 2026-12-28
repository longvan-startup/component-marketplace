import { lstat, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { RegistryFile } from '@marketplace/shared'
import { RegistryReleaseIntegrityError, readRegistryReleaseDependencies } from '../registry'

/** Helpers in `registry/_shared`. They are not catalog items, so no `/r/<name>.json` serves them. */
const SHARED_HELPERS = new Map([
  ['@luva/frame-loop', 'frame-loop.ts'],
  ['@luva/tactile-click', 'tactile-click.ts'],
])

export interface InstallDependencies {
  dependencies: string[]
  /** Dependencies the CLI still has to fetch from a registry. */
  registryDependencies: string[]
  /** Helper sources to ship inside the item, keyed by file name. */
  sharedFiles: RegistryFile[]
}

/**
 * Reads the dependencies of a release and swaps each shared helper for its source.
 * Shipping the source lets a Free item install from its URL alone, without an
 * `@luva` entry in the user's `components.json`.
 *
 * @throws {RegistryReleaseIntegrityError} When the manifest is invalid or a helper is unreadable.
 */
export async function readInstallDependencies(
  registryRoot: string,
  slug: string,
  version: string,
): Promise<InstallDependencies> {
  const declared = await readRegistryReleaseDependencies(registryRoot, slug, version)
  const registryDependencies: string[] = []
  const sharedFiles: RegistryFile[] = []

  for (const dependency of declared.registryDependencies) {
    const path = SHARED_HELPERS.get(dependency)
    if (path) {
      sharedFiles.push({ path, content: await readSharedHelper(registryRoot, path) })
    } else {
      registryDependencies.push(dependency)
    }
  }
  return { dependencies: declared.dependencies, registryDependencies, sharedFiles }
}

async function readSharedHelper(registryRoot: string, path: string): Promise<string> {
  const absolutePath = resolve(registryRoot, '_shared', path)
  try {
    const metadata = await lstat(absolutePath)
    if (!metadata.isFile()) throw new RegistryReleaseIntegrityError()
    return await readFile(absolutePath, 'utf8')
  } catch {
    throw new RegistryReleaseIntegrityError()
  }
}
