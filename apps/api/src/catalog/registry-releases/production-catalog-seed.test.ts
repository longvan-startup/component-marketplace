import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { readVerifiedRegistryRelease } from '../registry'
import { GLASS_BUBBLE_FILES } from './register-glass-bubble'
import { STACKED_BARS_FILES, STACKED_BARS_LATEST_FILES } from './register-stacked-bars'
import { STONE_SKIP_FILES, STONE_SKIP_LATEST_FILES } from './register-stone-skip'

const sourceFiles = [
  {
    slug: 'image-accordion',
    files: ['LICENSE.txt', 'README.md', 'image-accordion.css', 'image-accordion.tsx'],
  },
  { slug: 'stone-skip', files: STONE_SKIP_FILES },
  { slug: 'stacked-bars', files: STACKED_BARS_FILES },
  { slug: 'glass-bubble', files: GLASS_BUBBLE_FILES },
]

const craftReleases = [
  { slug: 'vernier-ruler', version: '1.0.0' },
  { slug: 'vinyl-sleeve', version: '1.0.0' },
  { slug: 'paper-fold', version: '1.0.0' },
  { slug: 'command-vault', version: '1.0.0' },
  { slug: 'split-flap', version: '1.0.0' },
  { slug: 'market-candle-chart', version: '1.0.0' },
  { slug: 'metallic-card', version: '1.0.0' },
  { slug: 'glass-bubble', version: '1.1.0' },
]

test('production seed checksums match every checked-in catalog release file', async () => {
  const migrationUrl = new URL(
    '../../../../../packages/db/drizzle/0009_production_catalog_seed.sql',
    import.meta.url,
  )
  const migration = await readFile(migrationUrl, 'utf8')

  for (const release of sourceFiles) {
    for (const path of release.files) {
      const sourceUrl = new URL(`../../../registry/${release.slug}/1.0.0/${path}`, import.meta.url)
      const source = await readFile(sourceUrl)
      const checksum = createHash('sha256').update(source).digest('hex')
      expect(migration).toContain(`('${release.slug}', '1.0.0', '${path}', '${checksum}')`)
    }
  }
})

/** Every file of each bundle has its checksum row in the migration and passes the registry checks. */
async function expectSeededBundles(
  migrationFile: string,
  releases: readonly { slug: string; version: string }[],
) {
  const migrationUrl = new URL(
    `../../../../../packages/db/drizzle/${migrationFile}`,
    import.meta.url,
  )
  const migration = await readFile(migrationUrl, 'utf8')
  const registryRoot = fileURLToPath(new URL('../../../registry/', import.meta.url))

  for (const release of releases) {
    const dirUrl = new URL(`../../../registry/${release.slug}/${release.version}/`, import.meta.url)
    const names = (await readdir(dirUrl)).sort()
    expect(names).toContain('LICENSE.txt')
    expect(names).toContain('README.md')

    const records: { path: string; checksumSha256: string }[] = []
    for (const path of names) {
      const bytes = await readFile(new URL(path, dirUrl))
      const checksum = createHash('sha256').update(bytes).digest('hex')
      expect(migration).toContain(
        `('${release.slug}', '${release.version}', '${path}', '${checksum}')`,
      )
      records.push({ path, checksumSha256: checksum })
    }

    const verified = await readVerifiedRegistryRelease(
      registryRoot,
      release.slug,
      release.version,
      records,
    )
    expect(verified.files.length).toBe(records.length)
  }
}

test('craft catalog seed checksums match checked-in bundles and pass registry integrity checks', async () => {
  await expectSeededBundles('0012_craft_catalog_seed.sql', craftReleases)
})

test('free demos 1.1.0 seed matches the checked-in bundles and the registration file lists', async () => {
  await expectSeededBundles('0013_free_demos_1_1_seed.sql', [
    { slug: 'stone-skip', version: '1.1.0' },
    { slug: 'stacked-bars', version: '1.1.0' },
  ])
  const stone = await readdir(new URL('../../../registry/stone-skip/1.1.0/', import.meta.url))
  const bars = await readdir(new URL('../../../registry/stacked-bars/1.1.0/', import.meta.url))
  expect(stone.sort()).toEqual([...STONE_SKIP_LATEST_FILES].sort())
  expect(bars.sort()).toEqual([...STACKED_BARS_LATEST_FILES].sort())
})
