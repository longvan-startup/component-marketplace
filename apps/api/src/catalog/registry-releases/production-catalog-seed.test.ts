import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { readVerifiedRegistryRelease } from '../registry'
import { GLASS_BUBBLE_FILES } from './register-glass-bubble'
import { STACKED_BARS_FILES, STACKED_BARS_LATEST_FILES } from './register-stacked-bars'
import { STONE_SKIP_FILES, STONE_SKIP_LATEST_FILES } from './register-stone-skip'

const manifestUrl = new URL('../../../../../packages/registry/registry.json', import.meta.url)

const legacyV1Files = [
  {
    slug: 'image-accordion',
    files: ['LICENSE.txt', 'README.md', 'image-accordion.css', 'image-accordion.tsx'],
  },
  { slug: 'stone-skip', files: STONE_SKIP_FILES },
  { slug: 'stacked-bars', files: STACKED_BARS_FILES },
  { slug: 'glass-bubble', files: GLASS_BUBBLE_FILES },
]

test('production seed checksums match every checked-in catalog release file', async () => {
  const migrationUrl = new URL(
    '../../../../../packages/db/drizzle/0009_production_catalog_seed.sql',
    import.meta.url,
  )
  const migration = await readFile(migrationUrl, 'utf8')

  for (const release of legacyV1Files) {
    for (const path of release.files) {
      const sourceUrl = new URL(`../../../registry/${release.slug}/1.0.0/${path}`, import.meta.url)
      const source = await readFile(sourceUrl)
      const checksum = createHash('sha256').update(source).digest('hex')
      expect(migration).toContain(`('${release.slug}', '1.0.0', '${path}', '${checksum}')`)
    }
  }
})

test('every manifest release matches its migration ledger and passes registry integrity checks', async () => {
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8')) as Array<{
    slug: string
    latestVersion: string
    migration?: string
  }>
  expect(manifest.length).toBeGreaterThanOrEqual(11)
  const registryRoot = fileURLToPath(new URL('../../../registry/', import.meta.url))

  for (const item of manifest) {
    const dirUrl = new URL(`../../../registry/${item.slug}/${item.latestVersion}/`, import.meta.url)

    if (item.migration) {
      const names = (await readdir(dirUrl)).sort()
      expect(names).toContain('LICENSE.txt')
      expect(names).toContain('README.md')

      const migration = await readFile(
        new URL(`../../../../../packages/db/drizzle/${item.migration}`, import.meta.url),
        'utf8',
      )

      const records: { path: string; checksumSha256: string }[] = []
      for (const path of names) {
        const bytes = await readFile(new URL(path, dirUrl))
        const checksum = createHash('sha256').update(bytes).digest('hex')
        expect(migration).toContain(
          `('${item.slug}', '${item.latestVersion}', '${path}', '${checksum}')`,
        )
        records.push({ path, checksumSha256: checksum })
      }

      const verified = await readVerifiedRegistryRelease(
        registryRoot,
        item.slug,
        item.latestVersion,
        records,
      )
      expect(verified.files.length).toBe(records.length)
      continue
    }

    const release = JSON.parse(await readFile(new URL('release.json', dirUrl), 'utf8')) as {
      files: Array<{ path: string; checksumSha256: string }>
    }
    const verified = await readVerifiedRegistryRelease(
      registryRoot,
      item.slug,
      item.latestVersion,
      release.files,
    )
    expect(verified.files.length).toBe(release.files.length)
  }

  const stone = await readdir(new URL('../../../registry/stone-skip/1.1.0/', import.meta.url))
  const bars = await readdir(new URL('../../../registry/stacked-bars/1.1.0/', import.meta.url))
  expect(stone.sort()).toEqual([...STONE_SKIP_LATEST_FILES].sort())
  expect(bars.sort()).toEqual([...STACKED_BARS_LATEST_FILES].sort())
})
