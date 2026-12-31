import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { releaseComponent } from './registry-release'
import { checkRegistryReleases, findRewrittenReleases } from './verify-registry-releases'

const SLUG = 'release-fixture'
let root = ''

/** Writes one component source and a manifest that points at `latestVersion`. */
async function writeSource(value: string, latestVersion: string): Promise<void> {
  const srcDir = join(root, 'packages/registry/src', SLUG)
  await mkdir(srcDir, { recursive: true })
  await writeFile(join(srcDir, 'index.ts'), `export const value = '${value}'\n`)
  await writeFile(join(srcDir, 'meta.json'), '{}')
  await writeFile(
    join(root, 'packages/registry/registry.json'),
    JSON.stringify([
      {
        slug: SLUG,
        name: 'Release Fixture',
        category: 'tool',
        accessTier: 'free',
        latestVersion,
        entry: 'index.ts',
        exportName: 'value',
      },
    ]),
  )
}

describe('registry release check', () => {
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'luva-release-'))
  })
  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  test('fails after a source change until a new version is released', async () => {
    await writeSource('first', '1.0.0')
    await releaseComponent(SLUG, '1.0.0', root)
    expect(await checkRegistryReleases(root)).toEqual([])

    await writeSource('second', '1.0.0')
    const errors = await checkRegistryReleases(root)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain(`${SLUG}: the source differs from release 1.0.0 (index.ts)`)

    await writeSource('second', '1.1.0')
    await releaseComponent(SLUG, '1.1.0', root)
    expect(await checkRegistryReleases(root)).toEqual([])
  })

  test('fails when a source file is missing from the release or the release does not exist', async () => {
    await writeSource('first', '1.0.0')
    expect(await checkRegistryReleases(root)).toHaveLength(1)

    await releaseComponent(SLUG, '1.0.0', root)
    await writeFile(join(root, 'packages/registry/src', SLUG, 'extra.css'), '.a{}\n')
    expect((await checkRegistryReleases(root))[0]).toContain('(extra.css)')
  })

  test('only files inside a version folder count as a published release', () => {
    expect(
      findRewrittenReleases([
        'apps/api/registry/hold-to-confirm/1.0.0/hold-to-confirm.tsx',
        // Moved to luva-pro, so its deletion here is expected.
        'apps/api/registry/rotary-knob/1.0.0/rotary-knob.tsx',
        'apps/api/registry/_shared/frame-loop.ts',
        'apps/api/registry/README.md',
        'packages/registry/src/rotary-knob/rotary-knob.tsx',
      ]),
    ).toEqual(['apps/api/registry/hold-to-confirm/1.0.0/hold-to-confirm.tsx'])
  })
})
