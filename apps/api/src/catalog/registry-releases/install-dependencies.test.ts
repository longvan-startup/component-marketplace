import { expect, test } from 'bun:test'
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, normalize, resolve } from 'node:path'
import { RegistryReleaseIntegrityError } from '../registry'
import { toShadcnRegistryItem } from '../shadcn-adapter'
import { readInstallDependencies } from './install-dependencies'

const REGISTRY_ROOT = resolve(import.meta.dir, '../../../registry')
const SOURCE_EXTENSIONS = ['', '.ts', '.tsx']

/** Every release as the CLI receives it, straight from the checked-in files. */
async function checkedInItems() {
  const items = []
  for (const slug of await readdir(REGISTRY_ROOT)) {
    if (slug === '_shared' || slug === 'README.md') continue
    for (const version of await readdir(join(REGISTRY_ROOT, slug))) {
      const releaseDir = join(REGISTRY_ROOT, slug, version)
      const files = await Promise.all(
        (await readdir(releaseDir)).map(async (path) => ({
          path,
          content: await Bun.file(join(releaseDir, path)).text(),
        })),
      )
      const install = await readInstallDependencies(REGISTRY_ROOT, slug, version)
      items.push(
        toShadcnRegistryItem({
          slug,
          name: slug,
          description: null,
          version,
          ...install,
          useSlugTargets: true,
          files,
        }),
      )
    }
  }
  return items
}

test('every checked-in release installs without a missing file or an unpublished dependency', async () => {
  const items = await checkedInItems()
  expect(items.length).toBeGreaterThan(20)
  const problems: string[] = []

  for (const item of items) {
    const targets = new Set(item.files.map((file) => file.target ?? file.path))
    for (const dependency of item.registryDependencies ?? []) {
      if (dependency.startsWith('@luva/')) problems.push(`${item.name} needs ${dependency}`)
    }
    for (const file of item.files) {
      for (const [, path = ''] of file.content.matchAll(
        /^(?:import|export|\})[^'"\n]*['"]((?:\.|@\/)[^'"]+)['"]/gm,
      )) {
        const wanted = path.startsWith('@/')
          ? path.slice(2)
          : normalize(join(dirname(file.target ?? file.path), path))
        if (!SOURCE_EXTENSIONS.some((extension) => targets.has(wanted + extension))) {
          problems.push(`${item.name}: ${file.path} imports ${path}`)
        }
      }
    }
  }
  expect(problems).toEqual([])
})

test('keeps other registry dependencies and rejects a missing helper', async () => {
  const root = await mkdtemp(join(tmpdir(), 'luva-install-deps-'))
  try {
    await mkdir(join(root, 'demo', '1.0.0'), { recursive: true })
    const manifest = join(root, 'demo', '1.0.0', 'release.json')

    await writeFile(manifest, JSON.stringify({ registryDependencies: ['button'] }))
    expect(await readInstallDependencies(root, 'demo', '1.0.0')).toEqual({
      dependencies: [],
      registryDependencies: ['button'],
      sharedFiles: [],
    })

    await writeFile(manifest, JSON.stringify({ registryDependencies: ['@luva/frame-loop'] }))
    await expect(readInstallDependencies(root, 'demo', '1.0.0')).rejects.toThrow(
      RegistryReleaseIntegrityError,
    )
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
